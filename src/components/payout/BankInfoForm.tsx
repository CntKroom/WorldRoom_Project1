import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Landmark, Check, ChevronDown, Eye, EyeOff } from "lucide-react";
import type { BankInfo } from "@/hooks/useCreatorPayout";

interface BankInfoFormProps {
  initialData: BankInfo | null;
  onSubmit: (data: {
    account_holder_name: string;
    iban: string;
    bic_swift: string;
    bank_country: string;
  }) => Promise<{ success: boolean }>;
  isSubmitting: boolean;
}

const bankCountries = [
  { code: "FR", name: "France" },
  { code: "BE", name: "Belgique" },
  { code: "CH", name: "Suisse" },
  { code: "LU", name: "Luxembourg" },
  { code: "MC", name: "Monaco" },
  { code: "DE", name: "Allemagne" },
  { code: "AT", name: "Autriche" },
  { code: "ES", name: "Espagne" },
  { code: "IT", name: "Italie" },
  { code: "PT", name: "Portugal" },
  { code: "NL", name: "Pays-Bas" },
  { code: "GB", name: "Royaume-Uni" },
  { code: "IE", name: "Irlande" },
  { code: "PL", name: "Pologne" },
  { code: "CZ", name: "République tchèque" },
  { code: "GR", name: "Grèce" },
  { code: "SE", name: "Suède" },
  { code: "DK", name: "Danemark" },
  { code: "FI", name: "Finlande" },
  { code: "NO", name: "Norvège" },
  { code: "MT", name: "Malte" },
  { code: "CY", name: "Chypre" },
].sort((a, b) => a.name.localeCompare(b.name, "fr"));

export const BankInfoForm = ({ initialData, onSubmit, isSubmitting }: BankInfoFormProps) => {
  const [isEditing, setIsEditing] = useState(!initialData?.is_verified);
  const [showIban, setShowIban] = useState(false);
  const [form, setForm] = useState({
    account_holder_name: "",
    iban: "",
    bic_swift: "",
    bank_country: "FR",
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        account_holder_name: initialData.account_holder_name,
        iban: "", // Don't prefill IBAN for security
        bic_swift: initialData.bic_swift,
        bank_country: initialData.bank_country,
      });
    }
  }, [initialData]);

  const formatIban = (value: string) => {
    const cleaned = value.replace(/\s/g, "").toUpperCase();
    return cleaned.match(/.{1,4}/g)?.join(" ") || cleaned;
  };

  const handleIbanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\s/g, "").toUpperCase();
    if (raw.length <= 34) {
      setForm({ ...form, iban: raw });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic IBAN validation
    if (form.iban.length < 15 || form.iban.length > 34) {
      return;
    }

    const result = await onSubmit(form);
    if (result.success) {
      setIsEditing(false);
    }
  };

  if (initialData?.is_verified && !isEditing) {
    return (
      <Card className="border-gold/20 bg-card/50">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Landmark className="w-4 h-4 text-gold" />
              Informations bancaires
            </CardTitle>
            <div className="flex items-center gap-2">
              <span className="text-xs text-green-500 flex items-center gap-1">
                <Check className="w-3 h-3" /> Vérifié
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(true)}
                className="text-xs"
              >
                Modifier
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="text-sm text-muted-foreground space-y-1">
            <p>{initialData.account_holder_name}</p>
            <p className="font-mono">•••• •••• •••• {initialData.iban_last4}</p>
            <p>BIC: {initialData.bic_swift}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-gold/20 bg-card/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Landmark className="w-4 h-4 text-gold" />
          Informations bancaires
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs">Titulaire du compte</Label>
            <Input
              value={form.account_holder_name}
              onChange={(e) => setForm({ ...form, account_holder_name: e.target.value })}
              placeholder="Nom complet du titulaire"
              required
              className="h-9"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">IBAN</Label>
            <div className="relative">
              <Input
                type={showIban ? "text" : "password"}
                value={formatIban(form.iban)}
                onChange={handleIbanChange}
                placeholder="FR76 1234 5678 9012 3456 7890 123"
                required
                className="h-9 font-mono pr-10"
              />
              <button
                type="button"
                onClick={() => setShowIban(!showIban)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showIban ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">BIC / SWIFT</Label>
              <Input
                value={form.bic_swift}
                onChange={(e) => setForm({ ...form, bic_swift: e.target.value.toUpperCase() })}
                placeholder="BNPAFRPP"
                required
                className="h-9 font-mono"
                maxLength={11}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Pays de la banque</Label>
              <div className="relative">
                <select
                  value={form.bank_country}
                  onChange={(e) => setForm({ ...form, bank_country: e.target.value })}
                  className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm appearance-none"
                >
                  {bankCountries.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            🔒 Vos données bancaires sont sécurisées et chiffrées.
          </p>

          <div className="flex gap-2 pt-2">
            {initialData?.is_verified && (
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setIsEditing(false)}
              >
                Annuler
              </Button>
            )}
            <Button
              type="submit"
              className="flex-1 bg-gold hover:bg-gold-bright text-accent-foreground"
              disabled={isSubmitting || form.iban.length < 15}
            >
              {isSubmitting ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
