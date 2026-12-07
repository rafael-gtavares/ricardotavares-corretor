import { Building2, CheckCircle2, Clock, Handshake, ImageOff, KeyRound, Plus, Star, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { useAsync } from "../../hooks/useAsync";
import { dashboardApi } from "../../api/dashboardApi";
import { PageHeader, Panel } from "../../components/admin/PageHeader";
import { StatCard } from "../../components/admin/StatCard";
import { ChartCard } from "../../components/admin/charts/ChartCard";
import { HorizontalBarChart } from "../../components/admin/charts/HorizontalBarChart";
import { TimelineChart } from "../../components/admin/charts/TimelineChart";
import { ActivityList } from "../../components/admin/ActivityList";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { ErrorState } from "../../components/ui/EmptyState";
import { PageLoader } from "../../components/ui/Spinner";
import { formatDate, formatMonthKey } from "../../helpers/formatters";
import { LEAD_STATUS_LABELS, LEAD_STATUS_TONES, PURPOSE_LABELS, STATUS_LABELS } from "../../helpers/propertyLabels";

// Todos os números vêm de agregações no MongoDB (endpoints /admin/dashboard/*).
export default function DashboardPage() {
  const { data, loading, error, reload } = useAsync(
    () => Promise.all([dashboardApi.summary(), dashboardApi.charts(), dashboardApi.activity()]),
    []
  );

  if (loading) return <PageLoader label="Carregando indicadores..." />;
  if (error) return <ErrorState error={error} onRetry={reload} />;

  const [summary, charts, activity] = data;
  const { byStatus } = summary;
  const categoryRows = charts.byCategory.map((c) => ({ label: c.name, count: c.count }));
  const purposeRows = charts.byPurpose.map((p) => ({ label: PURPOSE_LABELS[p.key], count: p.count }));
  const statusRows = charts.byStatus.map((s) => ({ label: STATUS_LABELS[s.key], count: s.count }));
  const toTable = (rows) => ({ columns: ["Item", "Imóveis"], rows: rows.map((r) => [r.label, r.count]) });

  return (
    <>
      <PageHeader
        title="Visão geral"
        description="Indicadores atualizados a partir do banco de dados."
        actions={<Button to="/admin/imoveis/novo"><Plus size={16} /> Cadastrar imóvel</Button>}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total de imóveis" value={summary.total} icon={Building2} to="/admin/imoveis" />
        <StatCard label="Disponíveis" value={byStatus.disponivel} icon={CheckCircle2} to="/admin/imoveis?status=disponivel" />
        <StatCard label="Reservados" value={byStatus.reservado} icon={Clock} to="/admin/imoveis?status=reservado" />
        <StatCard label="Vendidos" value={byStatus.vendido} icon={Handshake} to="/admin/imoveis?status=vendido" />
        <StatCard label="Alugados" value={byStatus.alugado} icon={KeyRound} to="/admin/imoveis?status=alugado" />
        <StatCard label="Em destaque" value={summary.featured} hint="visíveis no site" icon={Star} to="/admin/imoveis?featured=true" />
      </div>

      {(summary.leads.new > 0 || summary.withoutImages > 0) && (
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          {summary.leads.new > 0 && (
            <Link to="/admin/contatos?status=novo" className="flex flex-1 items-center gap-3 rounded-lg border border-brand/20 bg-brand-light/50 px-4 py-3 text-sm text-brand-dark hover:bg-brand-light">
              <Users size={18} /> <strong>{summary.leads.new}</strong> contato(s) novo(s) aguardando retorno
            </Link>
          )}
          {summary.withoutImages > 0 && (
            <div className="flex flex-1 items-center gap-3 rounded-lg border border-warning/20 bg-amber-50 px-4 py-3 text-sm text-warning">
              <ImageOff size={18} /> <strong>{summary.withoutImages}</strong> imóvel(is) sem fotografias
            </div>
          )}
        </div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <ChartCard
          className="lg:col-span-2"
          title="Evolução dos cadastros"
          description="Imóveis cadastrados por mês nos últimos 12 meses"
          table={{ columns: ["Mês", "Venda", "Aluguel", "Total"], rows: charts.timeline.map((m) => [formatMonthKey(m.month), m.venda, m.aluguel, m.total]) }}
        >
          <TimelineChart data={charts.timeline} />
        </ChartCard>
        <ChartCard title="Por categoria" table={toTable(categoryRows)}>
          <HorizontalBarChart data={categoryRows} />
        </ChartCard>
        <ChartCard title="Por finalidade" table={toTable(purposeRows)}>
          <HorizontalBarChart data={purposeRows} />
        </ChartCard>
        <ChartCard title="Por status" table={toTable(statusRows)}>
          <HorizontalBarChart data={statusRows} />
        </ChartCard>
        <Panel title="Últimos contatos" action={<Link to="/admin/contatos" className="text-xs font-semibold text-brand">Ver todos</Link>}>
          {activity.latestLeads.length ? (
            <ul className="-my-2 divide-y divide-line">
              {activity.latestLeads.map((l) => (
                <li key={l._id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-ink">{l.name}</span>
                    <span className="text-xs text-muted">{l.propertyCode || "Contato geral"} · {formatDate(l.createdAt)}</span>
                  </span>
                  <Badge tone={LEAD_STATUS_TONES[l.status]}>{LEAD_STATUS_LABELS[l.status]}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted">Nenhum contato recebido ainda.</p>
          )}
        </Panel>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Panel title="Cadastrados recentemente">
          <ActivityList items={activity.recentlyCreated} dateField="createdAt" />
        </Panel>
        <Panel title="Atualizados recentemente">
          <ActivityList items={activity.recentlyUpdated} dateField="updatedAt" />
        </Panel>
      </div>
    </>
  );
}
