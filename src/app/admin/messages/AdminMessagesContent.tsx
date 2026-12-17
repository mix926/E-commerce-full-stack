'use client';

import { useTransition } from 'react';
import { Mail, MailOpen, Trash2, Inbox } from 'lucide-react';
import { setContactMessageStatus, deleteContactMessage } from '@/actions/admin';
import { isNextRedirect } from '@/lib/nextRedirect';
import { useToast } from '@/context/ToastContext';
import { useLanguage } from '@/context/LanguageContext';
import AdminHeader from '@/components/admin/AdminHeader';
import DataTable from '@/components/admin/DataTable';

export interface MessageRow {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
  linkedUserName: string;
  linkedUserEmail: string;
}

interface Props {
  messages: MessageRow[];
}

export default function AdminMessagesContent({ messages }: Props) {
  const [isPending, startTransition] = useTransition();
  const toast = useToast();
  const { t } = useLanguage();

  const unread = messages.filter((m) => m.status !== 'read').length;

  function handleToggleStatus(row: MessageRow) {
    const next = row.status === 'read' ? 'new' : 'read';
    startTransition(async () => {
      try {
        await setContactMessageStatus(row.id, next);
        toast.success(next === 'read' ? t('admin.markedRead') : t('admin.markedNew'));
        window.location.reload();
      } catch (error) {
        if (isNextRedirect(error)) return;
        toast.error(t('admin.failedUpdateStatus'));
      }
    });
  }

  function handleDelete(row: MessageRow) {
    if (!window.confirm(t('admin.confirmDeleteMessage').replace('{name}', row.name))) {
      return;
    }
    startTransition(async () => {
      try {
        await deleteContactMessage(row.id);
        toast.success(t('admin.messageDeleted'));
        window.location.reload();
      } catch (error) {
        if (isNextRedirect(error)) return;
        toast.error(t('admin.failedDeleteMessage'));
      }
    });
  }

  return (
    <div>
      <AdminHeader
        title={t('admin.messagesTitle')}
        subtitle={t('admin.messagesSubtitle')}
        breadcrumbs={[{ label: 'Admin' }, { label: t('admin.messages') }]}
      />

      <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
        {/* Summary chips */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border border-gray-200 rounded-2xl px-5 py-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600"><Inbox className="w-5 h-5" /></div>
            <div>
              <p className="text-xl font-black text-[var(--p-heading)] leading-none">{messages.length}</p>
              <p className="text-xs text-gray-500 mt-1">{t('admin.totalMessages')}</p>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-2xl px-5 py-4 flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600"><Mail className="w-5 h-5" /></div>
            <div>
              <p className="text-xl font-black text-[var(--p-heading)] leading-none">{unread}</p>
              <p className="text-xs text-gray-500 mt-1">{t('admin.unread')}</p>
            </div>
          </div>
        </div>

        {/* Messages list */}
        <DataTable<MessageRow>
          columns={[
            { key: 'name', label: t('admin.sender'), sortable: true, render: (_: string, row: MessageRow) => (
                <div className="min-w-0">
                  <p className="font-bold text-[var(--p-heading)] truncate">{row.name}</p>
                  <a href={`mailto:${row.email}`} className="text-xs text-blue-600 hover:text-blue-700 truncate block">
                    {row.email}
                  </a>
                  {row.linkedUserEmail ? (
                    <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                      {t('admin.account')}: {row.linkedUserName || row.linkedUserEmail}
                    </span>
                  ) : (
                    <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {t('admin.guest')}
                    </span>
                  )}
                </div>
              ) },
            { key: 'subject', label: t('admin.subject'), sortable: true, render: (value: string) => (
                <span className="font-semibold text-[var(--p-heading)]">{value}</span>
              ) },
            { key: 'message', label: t('admin.message'), render: (value: string) => (
                <p className="text-xs text-gray-600 max-w-md truncate" title={value}>
                  {value}
                </p>
              ) },
            { key: 'status', label: t('admin.status'), sortable: true, width: '110px', render: (value: string) => (
                value === 'read' ? (
                  <span className="inline-block px-3 py-1 bg-slate-100 text-slate-600 text-xs font-bold rounded-full">{t('admin.statusRead')}</span>
                ) : (
                  <span className="inline-block px-3 py-1 bg-[var(--p-accent)] text-[var(--p-accent-text)] text-xs font-bold rounded-full">{t('admin.statusNew')}</span>
                )
              ) },
            { key: 'createdAt', label: t('admin.received'), sortable: true, width: '170px', render: (value: string) => (
                <span className="text-xs text-gray-500 whitespace-nowrap">
                  {new Date(value).toLocaleString()}
                </span>
              ) },
          ]}
          data={messages}
          searchableColumns={['name', 'email', 'subject']}
          actions={(row) => (
            <>
              <button
                onClick={() => handleToggleStatus(row)}
                disabled={isPending}
                title={row.status === 'read' ? t('admin.markUnread') : t('admin.markRead')}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-indigo-50 border border-indigo-200 text-indigo-600 text-xs font-bold rounded-lg hover:bg-indigo-100 transition-colors disabled:opacity-50"
              >
                {row.status === 'read' ? <Mail className="w-3.5 h-3.5" /> : <MailOpen className="w-3.5 h-3.5" />}
                {row.status === 'read' ? t('admin.markUnread') : t('admin.markRead')}
              </button>
              <button
                onClick={() => handleDelete(row)}
                disabled={isPending}
                title={t('admin.delete')}
                className="inline-flex items-center gap-1.5 px-3 py-2 bg-red-50 border border-red-200 text-red-600 text-xs font-bold rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t('admin.delete')}
              </button>
            </>
          )}
          emptyState={{
            title: t('admin.noMessagesTitle'),
            description: t('admin.noMessagesDesc'),
            icon: <Inbox className="w-14 h-14 text-[var(--p-muted)]" />,
          }}
        />
      </div>
    </div>
  );
}
