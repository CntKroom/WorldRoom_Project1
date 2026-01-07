import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { History, Clock, CheckCircle, XCircle, Banknote } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import type { WithdrawalRequest } from "@/hooks/useCreatorPayout";

interface WithdrawalHistoryProps {
  withdrawals: WithdrawalRequest[];
}

const statusConfig = {
  pending: {
    label: "En attente",
    icon: Clock,
    color: "text-amber-500",
    bg: "bg-amber-500/10",
  },
  approved: {
    label: "Validé",
    icon: CheckCircle,
    color: "text-blue-500",
    bg: "bg-blue-500/10",
  },
  paid: {
    label: "Payé",
    icon: Banknote,
    color: "text-green-500",
    bg: "bg-green-500/10",
  },
  rejected: {
    label: "Refusé",
    icon: XCircle,
    color: "text-red-500",
    bg: "bg-red-500/10",
  },
  cancelled: {
    label: "Annulé",
    icon: XCircle,
    color: "text-muted-foreground",
    bg: "bg-muted/50",
  },
};

export const WithdrawalHistory = ({ withdrawals }: WithdrawalHistoryProps) => {
  if (withdrawals.length === 0) {
    return (
      <Card className="border-gold/20 bg-card/50">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <History className="w-4 h-4 text-gold" />
            Historique des retraits
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            Aucun retrait effectué
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-gold/20 bg-card/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <History className="w-4 h-4 text-gold" />
          Historique des retraits
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {withdrawals.map((withdrawal) => {
            const config = statusConfig[withdrawal.status];
            const StatusIcon = config.icon;

            return (
              <div
                key={withdrawal.id}
                className="flex items-center justify-between p-3 rounded-lg bg-background/50"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${config.bg}`}>
                    <StatusIcon className={`w-4 h-4 ${config.color}`} />
                  </div>
                  <div>
                    <p className="font-medium">{withdrawal.amount_euros.toFixed(2)} €</p>
                    <p className="text-xs text-muted-foreground">
                      {withdrawal.amount_credits.toLocaleString("fr-FR")} credits
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-xs font-medium ${config.color}`}>
                    {config.label}
                  </span>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(withdrawal.requested_at), "dd MMM yyyy", { locale: fr })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
