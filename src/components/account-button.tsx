import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, CalendarDays, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";
import { LangSwitch, useLang } from "@/lib/i18n";
import { ThemeSwitch } from "@/lib/theme";
import { supabase } from "@/integrations/supabase/client";
export function AccountButton() {
  const { user, loading } = useAccount();
  const { t } = useLang();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  async function logout() {
    await queryClient.cancelQueries(); queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  if (loading) return <span className="h-9 w-24" />;
  const logoutLabel = t("Cerrar sesión", "Sign out");
  return <div className="flex items-center gap-2"><LangSwitch /><ThemeSwitch /><Button variant="outline" asChild><Link to={user ? "/agenda" : "/auth"}>{user ? <CalendarDays /> : <LogIn />}{user ? t("Mi agenda", "My agenda") : t("Entrar", "Sign in")}</Link></Button>{user && <Button size="icon" variant="ghost" title={logoutLabel} aria-label={logoutLabel} onClick={() => void logout()}><LogOut /></Button>}</div>;
}
