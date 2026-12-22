"use client";

import { useActionState } from "react";
import SubmitButton from "@/components/submit-button";
import { updateName } from "@/features/profile/actions";

export default function NameForm({ name }: { name: string }) {
  const [state, action] = useActionState(updateName, {});
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="name" className="mb-2 block font-semibold">
          Nome
        </label>
        <input
          id="name"
          name="name"
          defaultValue={name}
          autoComplete="name"
          required
          minLength={2}
          maxLength={120}
          className="min-h-12 w-full rounded-xl border border-[#d9c9b8] bg-white px-4"
        />
      </div>
      {state.error && (
        <p role="alert" className="text-[#8d4235]">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="text-[#236a64]">
          {state.message}
        </p>
      )}
      <SubmitButton
        loadingText="Salvando..."
        className="min-h-11 rounded-full bg-[#236a64] px-5 font-semibold text-white"
      >
        Salvar nome
      </SubmitButton>
    </form>
  );
}
