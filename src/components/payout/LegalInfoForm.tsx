import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Check, ChevronDown } from "lucide-react";
import type { LegalInfo } from "@/hooks/useCreatorPayout";

interface LegalInfoFormProps {
  initialData: LegalInfo | null;
  onSubmit: (data: Omit<LegalInfo, "id" | "is_verified">) => Promise<{ success: boolean }>;
  isSubmitting: boolean;
}

const countries = [
  { code: "FR", name: "France" },
  { code: "BE", name: "Belgique" },
  { code: "CH", name: "Suisse" },
  { code: "LU", name: "Luxembourg" },
  { code: "MC", name: "Monaco" },
  { code: "CA", name: "Canada" },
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
  { code: "SK", name: "Slovaquie" },
  { code: "HU", name: "Hongrie" },
  { code: "RO", name: "Roumanie" },
  { code: "BG", name: "Bulgarie" },
  { code: "HR", name: "Croatie" },
  { code: "SI", name: "Slovénie" },
  { code: "GR", name: "Grèce" },
  { code: "SE", name: "Suède" },
  { code: "DK", name: "Danemark" },
  { code: "FI", name: "Finlande" },
  { code: "NO", name: "Norvège" },
  { code: "MT", name: "Malte" },
  { code: "CY", name: "Chypre" },
  { code: "EE", name: "Estonie" },
  { code: "LV", name: "Lettonie" },
  { code: "LT", name: "Lituanie" },
  { code: "MA", name: "Maroc" },
  { code: "TN", name: "Tunisie" },
  { code: "SN", name: "Sénégal" },
  { code: "CI", name: "Côte d'Ivoire" },
].sort((a, b) => a.name.localeCompare(b.name, "fr"));

const statusOptions = [
  { value: "individual", label: "Particulier" },
  { value: "self_employed", label: "Auto-entrepreneur" },
  { value: "company", label: "Société" },
];

export const LegalInfoForm = ({ initialData, onSubmit, isSubmitting }: LegalInfoFormProps) => {
  const [isEditing, setIsEditing] = useState(!initialData?.is_verified);
  const [certified, setCertified] = useState(false);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    date_of_birth: "",
    country: "FR",
    address_line1: "",
    address_line2: "",
    city: "",
    postal_code: "",
    status: "individual" as "individual" | "self_employed" | "company",
    tax_number: "",
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        first_name: initialData.first_name,
        last_name: initialData.last_name,
        date_of_birth: initialData.date_of_birth,
        country: initialData.country,
        address_line1: initialData.address_line1,
        address_line2: initialData.address_line2 || "",
        city: initialData.city,
        postal_code: initialData.postal_code,
        status: initialData.status,
        tax_number: initialData.tax_number || "",
      });
    }
  }, [initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certified) return;

    const result = await onSubmit({
      ...form,
      address_line2: form.address_line2 || null,
      tax_number: form.tax_number || null,
    });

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
              <FileText className="w-4 h-4 text-gold" />
              Informations légales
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
            <p>{initialData.first_name} {initialData.last_name}</p>
            <p>{initialData.address_line1}</p>
            <p>{initialData.postal_code} {initialData.city}, {initialData.country}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-gold/20 bg-card/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <FileText className="w-4 h-4 text-gold" />
          Informations légales
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Prénom</Label>
              <Input
                value={form.first_name}
                onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                required
                className="h-9"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Nom</Label>
              <Input
                value={form.last_name}
                onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                required
                className="h-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Date de naissance</Label>
            <Input
              type="date"
              value={form.date_of_birth}
              onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
              required
              className="h-9"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Pays de résidence</Label>
            <div className="relative">
              <select
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm appearance-none"
              >
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Adresse</Label>
            <Input
              value={form.address_line1}
              onChange={(e) => setForm({ ...form, address_line1: e.target.value })}
              placeholder="Numéro et rue"
              required
              className="h-9"
            />
            <Input
              value={form.address_line2}
              onChange={(e) => setForm({ ...form, address_line2: e.target.value })}
              placeholder="Complément (optionnel)"
              className="h-9"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Code postal</Label>
              <Input
                value={form.postal_code}
                onChange={(e) => setForm({ ...form, postal_code: e.target.value })}
                required
                className="h-9"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Ville</Label>
              <Input
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                required
                className="h-9"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Statut</Label>
            <div className="relative">
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm appearance-none"
              >
                {statusOptions.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          {form.status !== "individual" && (
            <div className="space-y-1.5">
              <Label className="text-xs">Numéro fiscal / SIRET</Label>
              <Input
                value={form.tax_number}
                onChange={(e) => setForm({ ...form, tax_number: e.target.value })}
                placeholder="Numéro d'identification fiscale"
                className="h-9"
              />
            </div>
          )}

          <div className="flex items-start space-x-2 pt-2">
            <Checkbox
              id="certified"
              checked={certified}
              onCheckedChange={(checked) => setCertified(checked === true)}
            />
            <label htmlFor="certified" className="text-xs text-muted-foreground leading-tight">
              Je certifie l'exactitude des informations fournies
            </label>
          </div>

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
              disabled={!certified || isSubmitting}
            >
              {isSubmitting ? "Enregistrement..." : "Enregistrer"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};
