"use client";

import { useEffect, useRef, useState } from "react";
import SubmitButton from "@/components/submit-button";

export default function HoldReopenButton({
  action,
  onReopen,
}: {
  action?: (form: FormData) => void | Promise<void>;
  onReopen?: () => boolean;
}) {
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
    }, 900);
  }

  return (
    <>
      <button
        type="button"
        title="Segure por um instante para voltar à validação"
        className="relative inline-flex min-h-11 touch-none select-none items-center gap-2 overflow-hidden rounded-full border border-[#236a64] px-5 font-semibold text-[#236a64] hover:bg-[#d5e9dd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#236a64]"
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
          )
            cancelHold();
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
          <span aria-hidden="true" className="delete-hold-progress absolute inset-0 bg-[#d5e9dd]" />
        )}
        <span className="relative">
          {holding ? "Continue segurando" : "Segure para voltar à validação"}
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-label="Confirmar reabertura"
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-[#e6dacc] bg-[#fff8ed] p-6 text-[#183c38] shadow-xl backdrop:bg-black/40"
      >
        <h2 className="text-xl font-bold">Voltar à validação?</h2>
        <p className="mt-3 text-[#42605b]">
          Os participantes e as regras serão preservados. Todos os links anteriores deixarão de
          funcionar.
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
                loadingText="Reabrindo..."
                className="min-h-11 rounded-full bg-[#236a64] px-5 font-semibold text-white"
              >
                Sim, voltar
              </SubmitButton>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (onReopen?.()) dialog.current?.close();
                else setError("Não foi possível reabrir. Abra o sorteio novamente.");
              }}
              className="min-h-11 rounded-full bg-[#236a64] px-5 font-semibold text-white"
            >
              Sim, voltar
            </button>
          )}
        </div>
      </dialog>
    </>
  );
}
