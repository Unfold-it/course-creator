import { ConnectKeyForm } from "@/components/ConnectKeyForm";

export default function SettingsPage() {
  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-semibold text-slate-100">Settings</h1>
      <p className="mt-1 text-sm text-slate-400">
        Connect your UnfoldIt API key to enable AI course generation. Editing and exporting work without a key.
      </p>
      <div className="mt-6">
        <ConnectKeyForm />
      </div>
    </div>
  );
}
