import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut, CalendarDays, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAccount } from "@/lib/account";
import { supabase } from "@/integrations/supabase/client";
export function AccountButton() {
  const { user, loading } = useAccount();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  async function logout() {
    await queryClient.cancelQueries(); queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }
  if (loading) return <span className="h-9 w-24" />;
  return <div className="flex items-center gap-2"><Button variant="outline" asChild><Link to={user ? "/agenda" : "/auth"}>{user ? <CalendarDays /> : <LogIn />}{user ? "Mi agenda" : "Entrar"}</Link></Button>{user && <Button size="icon" variant="ghost" title="Cerrar sesión" aria-label="Cerrar sesión" onClick={() => void logout()}><LogOut /></Button>}</div>;
}