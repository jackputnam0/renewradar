import { PropsWithChildren } from 'react';
import clsx from 'clsx';

export interface CardProps extends PropsWithChildren {
  title?: string;
  className?: string;
  actions?: React.ReactNode;
}

export function Card({ title, className, actions, children }: CardProps) {
  return (
    <section
      className={clsx(
        'rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900',
        className,
      )}
    >
      {(title || actions) && (
        <header className="mb-3 flex items-center justify-between">
          {title && <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>}
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className="space-y-2 text-slate-700 dark:text-slate-200">{children}</div>
    </section>
  );
}
