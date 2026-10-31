import * as React from 'react';
import { cn } from '@/lib/utils';
import { Check, ChevronDown } from 'lucide-react';

const DropdownMenuContext = React.createContext({
  open: false,
  setOpen: () => {},
  close: () => {},
});

export function DropdownMenu({ children, open: controlledOpen, onOpenChange, className }) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = React.useCallback(
    (newVal) => {
      if (!isControlled) {
        setUncontrolledOpen(newVal);
      }
      onOpenChange?.(newVal);
    },
    [isControlled, onOpenChange]
  );

  const close = React.useCallback(() => setOpen(false), [setOpen]);
  const containerRef = React.useRef(null);

  // Close when clicking outside or pressing Escape
  React.useEffect(() => {
    if (!open) return;

    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        close();
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        close();
      }
    }

    document.addEventListener('pointerdown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, close]);

  return (
    <DropdownMenuContext.Provider value={{ open, setOpen, close }}>
      <div ref={containerRef} className={cn('relative inline-block text-left', className)}>
        {children}
      </div>
    </DropdownMenuContext.Provider>
  );
}

export function DropdownMenuTrigger({ children, asChild, render, className, ...props }) {
  const { open, setOpen } = React.useContext(DropdownMenuContext);

  const handleClick = (e) => {
    e.stopPropagation();
    setOpen(!open);
  };

  if (render) {
    return React.cloneElement(render, {
      onClick: handleClick,
      'aria-expanded': open,
      className: cn(render.props.className, className),
      children: render.props.children || children,
      ...props,
    });
  }

  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      onClick: handleClick,
      'aria-expanded': open,
      className: cn(children.props.className, className),
      ...props,
    });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-expanded={open}
      className={cn('inline-flex items-center justify-between gap-1.5 cursor-pointer select-none', className)}
      {...props}
    >
      {children}
    </button>
  );
}

export function DropdownMenuContent({
  children,
  className,
  align = 'start',
  sideOffset = 4,
  ...props
}) {
  const { open } = React.useContext(DropdownMenuContext);

  if (!open) return null;

  const alignmentClasses = {
    start: 'left-0 origin-top-left',
    end: 'right-0 origin-top-right',
    center: 'left-1/2 -translate-x-1/2 origin-top',
  };

  return (
    <div
      role="menu"
      style={{ marginTop: `${sideOffset}px` }}
      className={cn(
        'absolute z-50 min-w-[8.5rem] max-h-64 overflow-y-auto rounded-[6px] border border-slate-200 bg-white p-1 text-slate-900 shadow-lg ring-1 ring-black/5 animate-in fade-in-50 zoom-in-95',
        alignmentClasses[align] || alignmentClasses.start,
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function DropdownMenuItem({
  children,
  className,
  onClick,
  disabled = false,
  selected = false,
  ...props
}) {
  const { close } = React.useContext(DropdownMenuContext);

  const handleClick = (e) => {
    if (disabled) return;
    onClick?.(e);
    close();
  };

  return (
    <div
      role="menuitem"
      tabIndex={disabled ? -1 : 0}
      onClick={handleClick}
      className={cn(
        'relative flex items-center justify-between gap-2 select-none rounded-[4px] px-2.5 py-1.5 text-xs font-medium outline-none transition-colors cursor-pointer',
        disabled ? 'pointer-events-none opacity-40' : 'hover:bg-slate-100 hover:text-slate-900 focus:bg-slate-100',
        selected ? 'bg-blue-50 text-[#0078d4] font-semibold hover:bg-blue-50' : 'text-slate-700',
        className
      )}
      {...props}
    >
      <span className="truncate">{children}</span>
      {selected && <Check className="w-3.5 h-3.5 text-[#0078d4] flex-shrink-0" />}
    </div>
  );
}

export function DropdownMenuGroup({ children, className, ...props }) {
  return (
    <div className={cn('py-0.5', className)} {...props}>
      {children}
    </div>
  );
}

export function DropdownMenuLabel({ children, className, ...props }) {
  return (
    <div
      className={cn(
        'px-2.5 py-1 text-[10px] font-semibold tracking-wider text-slate-400 uppercase',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function DropdownMenuSeparator({ className, ...props }) {
  return <div className={cn('-mx-1 my-1 h-px bg-slate-100', className)} {...props} />;
}

/**
 * FilterSelect: A high-level Shadcn-styled dropdown select tailored for filters and forms.
 * Solves the mobile browser picker popup issue completely.
 */
export function FilterSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Select...',
  align = 'end',
  className,
  triggerClassName,
  contentClassName,
  prefixIcon,
  size = 'sm',
}) {
  const currentOption = options.find((opt) => String(opt.value) === String(value));
  const currentLabel = currentOption ? currentOption.label : placeholder;

  const sizeClasses = {
    sm: 'h-7 text-xs px-2',
    default: 'h-8 text-xs px-2.5',
  };

  return (
    <DropdownMenu className={className}>
      <DropdownMenuTrigger
        className={cn(
          'bg-white border border-slate-200 rounded-[4px] font-medium text-slate-800 shadow-xs hover:bg-slate-50 hover:border-slate-300 transition-colors focus:outline-none focus:border-[#0078d4]',
          sizeClasses[size] || sizeClasses.sm,
          triggerClassName
        )}
      >
        <span className="flex items-center gap-1.5 truncate">
          {prefixIcon && <span className="flex-shrink-0 text-slate-400">{prefixIcon}</span>}
          <span className="truncate">{currentLabel}</span>
        </span>
        <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 ml-1 transition-transform group-data-[state=open]:rotate-180" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className={cn('min-w-[9.5rem]', contentClassName)}>
        <DropdownMenuGroup>
          {options.map((opt) => {
            const isSelected = String(opt.value) === String(value);
            return (
              <DropdownMenuItem
                key={opt.value}
                selected={isSelected}
                onClick={() => onChange(opt.value)}
              >
                {opt.label}
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
