import { useState, useEffect } from "react"
import { Eye, EyeOff, Loader2, Trash2 } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAppStore } from "@/lib/store"
import type { Provider } from "@/types"

interface ApiKeyDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  provider: Provider | null
}

const PROVIDER_INFO: Record<string, { placeholder: string; envVar: string; label: string }> = {
  anthropic: { placeholder: "sk-ant-...", envVar: "ANTHROPIC_API_KEY", label: "API Key" },
  openai: { placeholder: "sk-...", envVar: "OPENAI_API_KEY", label: "API Key" },
  google: { placeholder: "AIza...", envVar: "GOOGLE_API_KEY", label: "API Key" },
  ollama: {
    placeholder: "http://localhost:11434",
    envVar: "OLLAMA_BASE_URL",
    label: "Base URL"
  }
}

export function ApiKeyDialog({
  open,
  onOpenChange,
  provider
}: ApiKeyDialogProps): React.JSX.Element | null {
  const [apiKey, setApiKey] = useState("")
  const [showKey, setShowKey] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [hasExistingKey, setHasExistingKey] = useState(false)

  const { setApiKey: saveApiKey, deleteApiKey } = useAppStore()

  // Check if there's an existing key when dialog opens
  useEffect(() => {
    if (open && provider) {
      setHasExistingKey(provider.hasApiKey)
      setApiKey("")
      setShowKey(false)
    }
  }, [open, provider])

  if (!provider) return null

  const info = PROVIDER_INFO[provider.id] || {
    placeholder: "...",
    envVar: "",
    label: "API Key"
  }

  const isOllama = provider.id === "ollama"

  async function handleSave(): Promise<void> {
    if (!apiKey.trim()) return
    if (!provider) return

    console.log("[ApiKeyDialog] Saving for provider:", provider.id)
    setSaving(true)
    try {
      await saveApiKey(provider.id, apiKey.trim())
      console.log("[ApiKeyDialog] Saved successfully")
      onOpenChange(false)
    } catch (e) {
      console.error("[ApiKeyDialog] Failed to save:", e)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(): Promise<void> {
    if (!provider) return
    setDeleting(true)
    try {
      await deleteApiKey(provider.id)
      onOpenChange(false)
    } catch (e) {
      console.error("Failed to delete:", e)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>
            {hasExistingKey
              ? `Update ${provider.name} ${info.label}`
              : `Add ${provider.name} ${info.label}`}
          </DialogTitle>
          <DialogDescription>
            {hasExistingKey
              ? `Enter a new ${info.label.toLowerCase()} to replace the existing one, or remove it.`
              : `Enter your ${provider.name} ${info.label.toLowerCase()} to use their models.`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <div className="relative">
              <Input
                type={isOllama || showKey ? "text" : "password"}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={hasExistingKey ? "••••••••••••••••" : info.placeholder}
                className="pr-10"
                autoFocus
              />
              {!isOllama && (
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Environment variable: <code className="text-foreground">{info.envVar}</code>
            </p>
          </div>
        </div>

        <div className="flex justify-between">
          {hasExistingKey ? (
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={handleDelete}
              disabled={deleting || saving}
            >
              {deleting ? (
                <Loader2 className="size-4 animate-spin mr-2" />
              ) : (
                <Trash2 className="size-4 mr-2" />
              )}
              Remove {info.label}
            </Button>
          ) : (
            <div />
          )}
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSave} disabled={!apiKey.trim() || saving}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : "Save"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
