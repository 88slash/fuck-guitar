/**
 * FRETSTUDIO 统一录音室风格自定义下拉框组件（StudioSelect）
 *
 * 设计说明：
 * 1. 替代样式割裂的浏览器原生 <select>，统一采用暗色玻璃拟态面板、暖琥珀金高亮与精细勾选反馈。
 * 2. 使用 Portal 挂载至 document.body 并自动计算视口边界（底部不足自动上弹、右侧溢出自动右对齐），
 *    杜绝在圆角卡片或横向滚动容器内被裁切。
 * 3. 支持可选副标题描述（如音色箱头说明、调弦音名）与完整键盘操作（↑/↓/Enter/Space/Esc/Home/End）。
 */

import React, { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface StudioSelectOption<T extends string = string> {
  value: T;
  label: string;
  /** 触发按钮内显示的可选精简标签（缺省时使用 label） */
  triggerLabel?: string;
  /** 下拉选项中的可选副标题说明 */
  description?: string;
  /** 右侧可选徽标（如调弦音名 E A D G B E） */
  badge?: string;
}

interface StudioSelectProps<T extends string = string> {
  value: T;
  options: readonly StudioSelectOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  placeholder?: string;
  /** 触发按钮左侧图标 */
  leadingIcon?: React.ReactNode;
  /** 触发按钮右侧附加装饰（如采样就绪绿点） */
  trailingAdornment?: React.ReactNode;
  /** 尺寸变体 */
  size?: 'sm' | 'md';
  /** 触发器强调态（如单弦筛选激活或金色调弦文字） */
  tone?: 'default' | 'accent' | 'gold-text';
  /** 面板水平对齐倾向 */
  align?: 'left' | 'right';
  /** 下拉面板最小宽度（px） */
  menuMinWidth?: number;
  /** 触发器额外类名（如 w-full） */
  className?: string;
  /** 选项文字使用等宽数字字体 */
  mono?: boolean;
}

interface MenuCoords {
  top: number;
  left: number;
  minWidth: number;
  maxHeight: number;
  placement: 'bottom' | 'top';
}

export function StudioSelect<T extends string = string>({
  value,
  options,
  onChange,
  ariaLabel,
  placeholder = '请选择…',
  leadingIcon,
  trailingAdornment,
  size = 'sm',
  tone = 'default',
  align = 'left',
  menuMinWidth = 180,
  className = '',
  mono = false,
}: StudioSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState<number>(-1);
  const [coords, setCoords] = useState<MenuCoords | null>(null);

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const suppressClickUntilRef = useRef<number>(0);
  const listboxId = useId();

  const selectedIndex = useMemo(
    () => options.findIndex((opt) => opt.value === value),
    [options, value],
  );
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null;

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const gap = 6;
    const margin = 12;

    const hasDesc = options.some((o) => Boolean(o.description));
    const estItemH = hasDesc ? 50 : 34;
    const estMenuH = Math.min(340, options.length * estItemH + 14);

    const spaceBelow = viewportH - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const placement: 'bottom' | 'top' =
      spaceBelow < Math.min(estMenuH, 200) && spaceAbove > spaceBelow ? 'top' : 'bottom';

    const maxHeight = Math.max(
      140,
      Math.min(360, (placement === 'bottom' ? spaceBelow : spaceAbove) - gap),
    );
    const width = Math.min(viewportW - margin * 2, Math.max(rect.width, menuMinWidth));

    let left = align === 'right' ? rect.right - width : rect.left;
    if (left + width > viewportW - margin) {
      left = Math.max(margin, viewportW - margin - width);
    }
    if (left < margin) {
      left = margin;
    }

    const actualH = Math.min(estMenuH, maxHeight);
    const top =
      placement === 'bottom'
        ? rect.bottom + gap
        : Math.max(margin, rect.top - gap - actualH);

    setCoords({ top, left, minWidth: width, maxHeight, placement });
  }, [align, menuMinWidth, options]);

  const closeMenu = useCallback((returnFocus = false) => {
    setOpen(false);
    setHighlightedIdx(-1);
    if (returnFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const openMenu = useCallback(() => {
    updatePosition();
    setHighlightedIdx(selectedIndex >= 0 ? selectedIndex : 0);
    setOpen(true);
  }, [selectedIndex, updatePosition]);

  // 展开后实时追踪定位并监听外部点击与窗口变化
  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        closeMenu(false);
      }
    };

    const handleViewportChange = () => updatePosition();
    const handleScroll = (e: Event) => {
      if (menuRef.current?.contains(e.target as Node)) return;
      updatePosition();
    };

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [open, updatePosition, closeMenu]);

  // 展开状态下捕获 Escape / 方向键 / Enter / Space，同时阻断向外冒泡（避免误触播放器快捷键）
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        closeMenu(true);
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        e.stopPropagation();
        setHighlightedIdx((prev) => (prev + 1) % options.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        e.stopPropagation();
        setHighlightedIdx((prev) => (prev <= 0 ? options.length - 1 : prev - 1));
        return;
      }
      if (e.key === 'Home') {
        e.preventDefault();
        e.stopPropagation();
        setHighlightedIdx(0);
        return;
      }
      if (e.key === 'End') {
        e.preventDefault();
        e.stopPropagation();
        setHighlightedIdx(options.length - 1);
        return;
      }
      if (e.key === 'Enter' || e.key === ' ' || e.code === 'Space') {
        e.preventDefault();
        e.stopPropagation();
        // 阻止键盘 Enter 在某些浏览器/输入法下紧随其后合成的残留 click 重新把刚关闭的菜单点开
        suppressClickUntilRef.current = performance.now() + 120;
        const picked = options[highlightedIdx];
        if (picked) {
          onChange(picked.value);
        }
        closeMenu(true);
        return;
      }
      if (e.key === 'Tab') {
        closeMenu(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [open, options, highlightedIdx, onChange, closeMenu]);

  // 高亮项超出可视区时平滑滚入视野
  useEffect(() => {
    if (!open || highlightedIdx < 0 || !menuRef.current) return;
    const el = menuRef.current.querySelector<HTMLElement>(`[data-opt-idx="${highlightedIdx}"]`);
    el?.scrollIntoView({ block: 'nearest' });
  }, [open, highlightedIdx]);

  const triggerToneClass =
    tone === 'accent'
      ? 'border-[#D9A05B]/75 bg-[#D9A05B]/15 text-[#F6D39B] font-medium'
      : tone === 'gold-text'
        ? open
          ? 'border-[#D9A05B]/70 bg-[#151822] text-[#F7D7A3] shadow-[0_0_0_2px_rgba(217,160,91,0.12)]'
          : 'border-white/[0.08] bg-[#12141B] text-[#F4CE97] hover:border-white/20 hover:bg-[#161923]'
        : open
          ? 'border-[#D9A05B]/70 bg-[#151822] text-[#F5F3EE] shadow-[0_0_0_2px_rgba(217,160,91,0.12)]'
          : 'border-white/[0.08] bg-[#12141B] text-[#ECEFF5] hover:border-white/20 hover:bg-[#161923]';

  const triggerSizeClass =
    size === 'md'
      ? 'rounded-xl px-3 py-2 text-xs'
      : 'rounded-xl px-2.5 py-1.5 text-xs';

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (open) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      openMenu();
    }
  };

  const handleTriggerClick = () => {
    if (performance.now() < suppressClickUntilRef.current) return;
    if (open) {
      closeMenu(false);
    } else {
      openMenu();
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        onClick={handleTriggerClick}
        onKeyDown={handleTriggerKeyDown}
        className={`inline-flex items-center justify-between gap-2 border outline-none transition cursor-pointer select-none ${triggerSizeClass} ${triggerToneClass} ${
          mono ? 'font-mono-num' : ''
        } ${className}`}
      >
        <span className="inline-flex items-center gap-1.5 min-w-0">
          {leadingIcon && <span className="shrink-0 flex items-center">{leadingIcon}</span>}
          <span className="truncate font-medium">
            {selectedOption ? (selectedOption.triggerLabel ?? selectedOption.label) : placeholder}
          </span>
        </span>
        <span className="inline-flex items-center gap-1.5 shrink-0">
          {trailingAdornment}
          <ChevronDown
            className={`h-3.5 w-3.5 text-[#8E96A8] transition-transform duration-150 ${
              open ? 'rotate-180 text-[#D9A05B]' : ''
            }`}
          />
        </span>
      </button>

      {open &&
        coords &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            style={{
              position: 'fixed',
              top: coords.top,
              left: coords.left,
              minWidth: coords.minWidth,
              maxWidth: 'calc(100vw - 24px)',
              maxHeight: coords.maxHeight,
            }}
            className="z-50 overflow-y-auto rounded-2xl border border-white/[0.11] bg-[#131620]/96 p-1.5 shadow-[0_22px_50px_-14px_rgba(0,0,0,0.85)] backdrop-blur-xl animate-studio-dropdown"
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isHighlighted = idx === highlightedIdx;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  data-opt-idx={idx}
                  onMouseEnter={() => setHighlightedIdx(idx)}
                  onClick={() => {
                    onChange(opt.value);
                    closeMenu(true);
                  }}
                  className={`flex w-full items-start justify-between gap-3 rounded-xl px-3 py-2 text-left transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#D9A05B]/16 text-[#F7D7A3]'
                      : isHighlighted
                        ? 'bg-white/[0.07] text-[#F5F3EE]'
                        : 'text-[#D4DAE6] hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs leading-snug ${
                          isSelected ? 'font-semibold text-[#F8D9A8]' : 'font-medium'
                        } ${mono ? 'font-mono-num' : ''}`}
                      >
                        {opt.label}
                      </span>
                      {opt.badge && (
                        <span className="font-mono-num rounded-md border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-[#9EA6B8] shrink-0">
                          {opt.badge}
                        </span>
                      )}
                    </div>
                    {opt.description && (
                      <div className="text-[11px] leading-snug text-[#8A93A5]">
                        {opt.description}
                      </div>
                    )}
                  </div>
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center">
                    {isSelected && <Check className="h-3.5 w-3.5 text-[#D9A05B]" />}
                  </span>
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}
