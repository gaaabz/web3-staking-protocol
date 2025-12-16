"use client";

import {
  useEffect,
  useCallback,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/shared/lib/cn";
import styles from "./Modal.module.css";

type ModalSize = "sm" | "md" | "lg" | "xl";

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  size?: ModalSize;
  closeOnOverlayClick?: boolean;
  closeOnEsc?: boolean;
  children: ReactNode;
}

export interface ModalHeaderProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  onClose?: () => void;
}

export interface ModalBodyProps extends HTMLAttributes<HTMLDivElement> {}

export interface ModalFooterProps extends HTMLAttributes<HTMLDivElement> {}

const CloseIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

export function Modal({
  isOpen,
  onClose,
  size = "md",
  closeOnOverlayClick = true,
  closeOnEsc = true,
  children,
}: ModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleEsc = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && closeOnEsc) {
        onClose();
      }
    },
    [closeOnEsc, onClose]
  );

  useEffect(() => {
    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEsc);
      document.body.style.overflow = "";
    };
  }, [isOpen, handleEsc]);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div className={styles.modal} role="dialog" aria-modal="true">
      <div
        className={styles.modal__overlay}
        onClick={closeOnOverlayClick ? onClose : undefined}
        aria-hidden="true"
      />
      <div className={cn(styles.modal__content, styles[`modal__content--${size}`])}>
        {children}
      </div>
    </div>,
    document.body
  );
}

export function ModalHeader({
  className,
  title,
  onClose,
  children,
  ...props
}: ModalHeaderProps) {
  return (
    <div className={cn(styles.modal__header, className)} {...props}>
      {children || (
        <>
          <h2 className={styles.modal__title}>{title}</h2>
          {onClose && (
            <button
              type="button"
              className={styles.modal__close}
              onClick={onClose}
              aria-label="Close modal"
            >
              <CloseIcon />
            </button>
          )}
        </>
      )}
    </div>
  );
}

export function ModalBody({ className, ...props }: ModalBodyProps) {
  return <div className={cn(styles.modal__body, className)} {...props} />;
}

export function ModalFooter({ className, ...props }: ModalFooterProps) {
  return <div className={cn(styles.modal__footer, className)} {...props} />;
}
