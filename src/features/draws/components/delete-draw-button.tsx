"use client";

import { useEffect, useRef, useState } from "react";
import SubmitButton from "@/components/submit-button";

type Props = {
  name: string;
  action?: (form: FormData) => void | Promise<void>;
  onDelete?: () => boolean;
};

const holdDuration = 900;

export default function DeleteDrawButton({ name, action, onDelete }: Props) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [holding, setHolding] = useState(false);
  const [error, setError] = useState("");

  function cancelHold() {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
    setHolding(false);
  }

  useEffect(() => {
    return () => {
      if (timer.current !== null) clearTimeout(timer.current);
    };
  }, []);

  function startHold() {
    if (timer.current !== null || dialog.current?.open) return;
    setHolding(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      setHolding(false);
      setError("");
      dialog.current?.showModal();
    }, holdDuration);
  }

  function confirmLocal() {
    if (onDelete?.()) {
      dialog.current?.close();
    } else {
      setError("Não foi possível excluir. Atualize a página e tente novamente.");
    }
  }

  return (
    <>
      <button
        type="button"
        aria-label={`Segure para excluir ${name}`}
        title="Segure por um instante para excluir"
        className="relative inline-flex min-h-11 touch-none select-none items-center gap-2 overflow-hidden rounded-full border border-[#c77a6a] px-4 text-sm font-semibold text-[#943f32] hover:bg-[#fce0d3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#943f32]"
        onPointerDown={(event) => {
          if (event.button !== 0 || !event.isPrimary) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          startHold();
        }}
        onPointerUp={cancelHold}
        onPointerMove={(event) => {
          if (timer.current === null) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (
            event.clientX < bounds.left ||
            event.clientX > bounds.right ||
            event.clientY < bounds.top ||
            event.clientY > bounds.bottom
          ) {
            cancelHold();
          }
        }}
        onPointerCancel={cancelHold}
        onLostPointerCapture={cancelHold}
        onKeyDown={(event) => {
          if (event.key !== " " && event.key !== "Enter") return;
          event.preventDefault();
          if (!event.repeat) startHold();
        }}
        onKeyUp={(event) => {
          if (event.key === " " || event.key === "Enter") {
            event.preventDefault();
            cancelHold();
          }
        }}
        onBlur={cancelHold}
        onContextMenu={(event) => event.preventDefault()}
      >
        {holding && (
          <span aria-hidden="true" className="delete-hold-progress absolute inset-0 bg-[#f5c2b2]" />
        )}
        <svg
          aria-hidden="true"
          className="relative size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5" />
        </svg>
        <span className="relative">{holding ? "Continue segurando" : "Segure para excluir"}</span>
      </button>
      <dialog
        ref={dialog}
        aria-label="Confirmar exclusão"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-[#e6dacc] bg-[#fff8ed] p-6 text-[#183c38] shadow-xl backdrop:bg-black/40"
      >
        <h2 className="text-xl font-bold">Deseja excluir este sorteio?</h2>
        <p className="mt-3 break-words text-[#42605b]">
          O sorteio <strong>{name}</strong> será excluído permanentemente.
        </p>
        <p className="mt-2 text-sm text-[#42605b]">
          Se houver links individuais, eles deixarão de funcionar.
        </p>
        {error && (
          <p role="alert" className="mt-3 text-[#943f32]">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            autoFocus
            onClick={() => dialog.current?.close()}
            className="min-h-11 rounded-full border border-[#d9c9b8] px-5 font-semibold"
          >
            Cancelar
          </button>
          {action ? (
            <form action={action}>
              <SubmitButton
                loadingText="Excluindo..."
                className="min-h-11 rounded-full bg-[#943f32] px-5 font-semibold text-white"
              >
                Sim, excluir
              </SubmitButton>
            </form>
          ) : (
            <button
              type="button"
              onClick={confirmLocal}
              className="min-h-11 rounded-full bg-[#943f32] px-5 font-semibold text-white"
            >
              Sim, excluir
            </button>
          )}
        </div>
      </dialog>
    </>
  );
}
