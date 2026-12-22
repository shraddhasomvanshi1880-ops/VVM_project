import { useT } from "../../lib/i18n";
import { Shell, primaryBtn } from "./ui";

/**
 * Password recovery is intentionally disabled in this localStorage-only demo.
 * An email address alone is not proof of account ownership. Re-enable recovery
 * only after implementing server-side, time-limited email verification.
 */
export default function Forgot({ go }: { go: (r: string, notice?: string) => void }) {
  const { t } = useT();

  return (
    <Shell>
      <h1 className="mt-2 text-2xl font-bold">{t("Forgot password?")}</h1>
      <p className="text-sm text-slate-500">
        {t("Secure password recovery is not available in this demo.")}
      </p>
      <div role="note" className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-800">
        <b>{t("Password reset disabled for security")}</b>
        <p className="mt-2">
          {t("This portal stores accounts in this browser and cannot verify email ownership. Allowing a reset with only an email address could let someone take over another account. Please contact your portal administrator. No password has been changed.")}
        </p>
      </div>
      <button onClick={() => go("login")} className={`${primaryBtn} mt-5`}>
        {t("Back to login")}
      </button>
    </Shell>
  );
}
