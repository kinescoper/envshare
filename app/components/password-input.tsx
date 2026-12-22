"use client";
import { useEffect, useState } from "react";
import {
  CheckIcon,
  ClipboardDocumentCheckIcon,
  ClipboardDocumentIcon,
  EyeIcon,
  EyeSlashIcon,
  SparklesIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { generatePassword, passwordCriteria, passwordStrength } from "pkg/password";

const iconButton =
  "p-1 duration-150 rounded text-zinc-500 hover:text-zinc-100 focus:outline-none focus-visible:ring-1 focus-visible:ring-zinc-100/80 disabled:opacity-40 disabled:pointer-events-none";

const strengthStyles = {
  weak: { label: "Weak", segments: 1, bar: "bg-red-500", text: "text-red-500" },
  medium: { label: "Medium", segments: 2, bar: "bg-yellow-500", text: "text-yellow-500" },
  strong: { label: "Strong", segments: 3, bar: "bg-green-500", text: "text-green-500" },
};

export const CopyPasswordButton: React.FC<{ password: string }> = ({ password }) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);

  const label = copied ? "Password copied" : "Copy password";
  return (
    <button
      type="button"
      className={iconButton}
      aria-label={label}
      title={label}
      disabled={!password}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(password);
          setCopied(true);
        } catch (e) {
          console.error(e);
        }
      }}
    >
      {copied ? (
        <ClipboardDocumentCheckIcon className="w-5 h-5 text-green-500" aria-hidden="true" />
      ) : (
        <ClipboardDocumentIcon className="w-5 h-5" aria-hidden="true" />
      )}
    </button>
  );
};

const PasswordStrengthMeter: React.FC<{ password: string }> = ({ password }) => {
  const { label, segments, bar, text } = strengthStyles[passwordStrength(password)];

  return (
    <div className="px-3 mt-3">
      <div className="flex items-center gap-2">
        {[1, 2, 3].map((segment) => (
          <div
            key={segment}
            className={`h-1 flex-1 rounded duration-150 ${segment <= segments ? bar : "bg-zinc-700"}`}
          />
        ))}
        <span className={`w-16 text-xs font-medium text-right ${text}`} role="status">
          <span className="sr-only">Password strength: </span>
          {label}
        </span>
      </div>
      <ul className="flex flex-wrap mt-2 text-xs gap-x-4 gap-y-1">
        {passwordCriteria(password).map((c) => (
          <li key={c.label} className={`flex items-center gap-1 ${c.met ? "text-green-500" : "text-zinc-500"}`}>
            {c.met ? (
              <CheckIcon className="w-3 h-3" aria-hidden="true" />
            ) : (
              <XMarkIcon className="w-3 h-3" aria-hidden="true" />
            )}
            <span>{c.label}</span>
            <span className="sr-only">{c.met ? "(met)" : "(not met)"}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Choosing a new password: adds the generator, copy button and strength meter. */
  isNew?: boolean;
};

export const PasswordInput: React.FC<Props> = ({ label, value, onChange, isNew }) => {
  const [visible, setVisible] = useState(false);
  const toggleLabel = visible ? "Hide password" : "Show password";

  return (
    <div className="mt-4">
      <div className="flex items-center w-full h-16 gap-1 px-3 py-2 duration-150 border rounded hover:border-zinc-100/80 border-zinc-600 focus-within:border-zinc-100/80 focus-within:ring-0 ">
        <div className="flex-1 min-w-0">
          <label htmlFor="password" className="block text-xs font-medium text-zinc-100">
            {label}
          </label>
          <input
            type={visible ? "text" : "password"}
            name="password"
            id="password"
            autoComplete={isNew ? "new-password" : "off"}
            autoCapitalize="none"
            spellCheck={false}
            className="w-full p-0 text-base bg-transparent border-0 appearance-none text-zinc-100 placeholder-zinc-500 focus:ring-0 sm:text-sm"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
        {isNew ? (
          <button
            type="button"
            className={iconButton}
            aria-label="Generate password"
            title="Generate password"
            onClick={() => {
              onChange(generatePassword());
              setVisible(true);
            }}
          >
            <SparklesIcon className="w-5 h-5" aria-hidden="true" />
          </button>
        ) : null}
        <button
          type="button"
          className={iconButton}
          aria-label={toggleLabel}
          title={toggleLabel}
          onClick={() => setVisible(!visible)}
        >
          {visible ? (
            <EyeSlashIcon className="w-5 h-5" aria-hidden="true" />
          ) : (
            <EyeIcon className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
        {isNew ? <CopyPasswordButton password={value} /> : null}
      </div>
      {isNew && value ? <PasswordStrengthMeter password={value} /> : null}
    </div>
  );
};
