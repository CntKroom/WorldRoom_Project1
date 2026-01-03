import { CreditCard, ChevronRight } from "lucide-react";

const UserSubscriptions = () => {
  return (
    <section className="px-6 mb-6">
      <h3 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wider">
        Mes Abonnements
      </h3>

      <div className="bg-card/30 backdrop-blur-sm border border-border/30 rounded-xl">
        <button className="w-full flex items-center justify-between py-4 px-4 hover:bg-card/50 transition-colors rounded-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-primary" />
            </div>
            <div className="text-left">
              <p className="text-sm font-medium text-foreground">Gérer mes abonnements</p>
              <p className="text-xs text-muted-foreground">Aucun abonnement actif</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>
    </section>
  );
};

export default UserSubscriptions;
