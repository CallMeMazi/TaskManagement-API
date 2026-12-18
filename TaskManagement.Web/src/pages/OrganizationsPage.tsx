import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Plus } from "lucide-react";
import { useCreateOrganization, useOrganizations } from "../features/organizations";
import { organizationRoleMeta } from "../lib/labels";
import { organizationSchema, type OrganizationValues } from "../lib/schemas";
import { getErrorMessage } from "../lib/api";
import { toastSuccess } from "../lib/feedback";
import { faNum } from "../lib/utils";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { usePageTitle } from "../hooks/usePageTitle";
import { PageHeader } from "../components/ui/PageHeader";
import { SearchField } from "../components/ui/SearchField";
import { Button } from "../components/ui/Button";
import { Dialog, DialogContent, DialogFooter, DialogHeader } from "../components/ui/Dialog";
import { Field, Input, Textarea } from "../components/ui/Field";
import { MetaBadge } from "../components/ui/MetaBadge";
import { InlineAlert } from "../components/ui/InlineAlert";
import { EmptyState, ErrorState, ListSkeleton } from "../components/ui/States";
import { FadeItem, Stagger } from "../components/ui/Motion";

export function OrganizationsPage() {
  usePageTitle("سازمان‌ها");
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const debounced = useDebouncedValue(search);
  const query = useOrganizations(debounced);

  return (
    <div className="space-y-6">
      <PageHeader
        title="سازمان‌ها"
        description="هر حساب حداکثر سه سازمان می‌سازد. مدیریت اعضا و دعوت فقط برای مالک است."
        actions={
          <Button onClick={() => setOpen(true)}>
            <Plus className="size-4" aria-hidden />
            سازمان جدید
          </Button>
        }
      />
      <SearchField value={search} onChange={setSearch} placeholder="جست‌وجوی نام سازمان" />

      {query.isLoading ? (
        <ListSkeleton />
      ) : query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : query.data && query.data.length > 0 ? (
        <Stagger className="grid gap-4 md:grid-cols-2">
          {query.data.map((org) => (
            <FadeItem key={org.id}>
            <Link to={`/organizations/${org.id}`} className="panel panel-interactive block p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-[16px] font-semibold text-ink">{org.orgName}</h2>
                  <p className="mt-1 truncate text-[12px] text-faint" dir="ltr">
                    {org.secondOrgName} · {org.orgCode}
                  </p>
                </div>
                <MetaBadge meta={organizationRoleMeta[org.myRole]} />
              </div>
              <p className="mt-3 line-clamp-2 text-[13px] leading-6 text-muted">{org.orgDescription}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-[11.5px] text-faint">
                <span className="chip">{faNum(org.memberCount)} عضو</span>
                <span className="chip">{faNum(org.projectCount)} پروژه</span>
                <span className="chip">{org.isActive ? "فعال" : "غیرفعال"}</span>
              </div>
            </Link>
            </FadeItem>
          ))}
        </Stagger>
      ) : (
        <div className="panel">
          <EmptyState
            icon={Building2}
            title={search ? "سازمانی با این نام نیست" : "هنوز سازمانی نساخته‌اید"}
            description="سازمان، ظرف پروژه‌ها و دعوت اعضاست."
            action={<Button onClick={() => setOpen(true)}>ساخت سازمان</Button>}
          />
        </div>
      )}

      <CreateOrganizationDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}

function CreateOrganizationDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const navigate = useNavigate();
  const createOrg = useCreateOrganization();
  const [formError, setFormError] = useState<string | null>(null);
  const form = useForm<OrganizationValues>({
    resolver: zodResolver(organizationSchema),
    defaultValues: { orgName: "", secondOrgName: "", orgDescription: "", maxUser: 10 },
  });

  async function onSubmit(values: OrganizationValues) {
    setFormError(null);
    try {
      await createOrg.mutateAsync(values);
      toastSuccess("سازمان ساخته شد");
      form.reset();
      onOpenChange(false);
      navigate("/organizations");
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (form.formState.isSubmitting) return;
        onOpenChange(next);
        if (!next) {
          form.reset();
          setFormError(null);
        }
      }}
    >
      <DialogContent>
        <DialogHeader
          title="سازمان جدید"
          description="نام لاتین در کد سازمان استفاده می‌شود. ظرفیت اعضا بین ۶ تا ۵۰ نفر است."
        />
        <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <Field label="نام" htmlFor="org-name" required error={form.formState.errors.orgName?.message}>
            <Input id="org-name" maxLength={100} {...form.register("orgName")} />
          </Field>
          <Field label="نام لاتین" htmlFor="org-latin" required error={form.formState.errors.secondOrgName?.message}>
            <Input id="org-latin" dir="ltr" className="field-ltr" maxLength={120} {...form.register("secondOrgName")} />
          </Field>
          <Field label="توضیح" htmlFor="org-description" required error={form.formState.errors.orgDescription?.message}>
            <Textarea id="org-description" maxLength={400} {...form.register("orgDescription")} />
          </Field>
          <Field label="ظرفیت اعضا" htmlFor="org-capacity" required error={form.formState.errors.maxUser?.message} hint="بیشتر از ۵ و حداکثر ۵۰">
            <Input id="org-capacity" type="number" min={6} max={50} {...form.register("maxUser", { valueAsNumber: true })} />
          </Field>
          {formError ? <InlineAlert>{formError}</InlineAlert> : null}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>انصراف</Button>
            <Button type="submit" loading={form.formState.isSubmitting}>ساخت</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
