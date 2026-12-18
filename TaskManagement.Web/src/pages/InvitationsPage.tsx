import { Mail } from "lucide-react";
import { useAcceptInvitation, useMyInvitations } from "../features/organizations";
import { invitationStatusMeta } from "../lib/labels";
import { InvitationStatus } from "../types/api";
import { formatDateTime } from "../lib/utils";
import { runAction } from "../lib/feedback";
import { usePageTitle } from "../hooks/usePageTitle";
import { PageHeader } from "../components/ui/PageHeader";
import { MetaBadge } from "../components/ui/MetaBadge";
import { Button } from "../components/ui/Button";
import { EmptyState, ErrorState, ListSkeleton } from "../components/ui/States";
import { FadeItem, Stagger } from "../components/ui/Motion";

export function InvitationsPage() {
  usePageTitle("دعوت‌ها");
  const query = useMyInvitations();
  const accept = useAcceptInvitation();

  return (
    <div className="space-y-6">
      <PageHeader
        title="دعوت‌ها"
        description="دعوت‌هایی که سازمان‌ها برای این حساب فرستاده‌اند. پذیرش، شما را به اعضا اضافه می‌کند."
      />

      {query.isLoading ? (
        <ListSkeleton rows={3} />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : query.data && query.data.length > 0 ? (
        <Stagger className="space-y-3">
          {query.data.map((invitation) => {
            const expired = new Date(invitation.expiredAt).getTime() < Date.now();
            const canAccept = invitation.status === InvitationStatus.Pending && !expired;
            return (
              <FadeItem key={invitation.id}>
              <article className="panel flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[16px] font-semibold text-ink">{invitation.orgName}</h2>
                    <MetaBadge meta={invitationStatusMeta[expired && invitation.status === InvitationStatus.Pending ? InvitationStatus.Expired : invitation.status]} />
                  </div>
                  <p className="mt-1 text-[12px] text-faint" dir="ltr">{invitation.secondOrgName}</p>
                  <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-muted">{invitation.orgDescription}</p>
                  <p className="mt-2 text-[11.5px] text-faint">اعتبار تا {formatDateTime(invitation.expiredAt)}</p>
                </div>
                <Button
                  type="button"
                  disabled={!canAccept}
                  loading={accept.isPending && accept.variables === invitation.token}
                  onClick={() => void runAction(() => accept.mutateAsync(invitation.token), "به سازمان پیوستید")}
                >
                  پذیرش
                </Button>
              </article>
              </FadeItem>
            );
          })}
        </Stagger>
      ) : (
        <div className="panel">
          <EmptyState icon={Mail} title="دعوت بازی ندارید" description="وقتی مالک سازمانی شما را دعوت کند، اینجا نمایش داده می‌شود." />
        </div>
      )}
    </div>
  );
}
