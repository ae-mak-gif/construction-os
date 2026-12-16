import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { MessageSquare, Mail, Smartphone, Send, Search } from 'lucide-react';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { messages, type Message } from '@/data/mockData';
import { useBuildFlowData } from '@/context/BuildFlowDataContext';

export function Communications() {
  const { create, records } = useBuildFlowData();
  const { membership } = useAuth();
  const liveMessages = useMemo<Message[]>(() => records.messages?.length ? records.messages.map((row) => {
    const content = String(row.content ?? '');
    const recipientLine = content.match(/^To:\s*(.+)$/m)?.[1] ?? 'BuildFlow';
    const body = content.replace(/^To:[^\r\n]*(?:\r?\n){2}/, '');
    const channel = row.message_type === 'sms' ? 'SMS' : row.message_type === 'email' ? 'Email' : 'WhatsApp';
    return { id: row.id, channel, from: 'BuildFlow', to: recipientLine, subject: String(row.subject ?? ''), preview: body, time: String(row.created_at ?? '').slice(11, 16), unread: false } as Message;
  }) : [], [records.messages]);
  const [messageItems, setMessageItems] = useState<Message[]>([]);
  const [recipient, setRecipient] = useState('');
  const [subject, setSubject] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [replySaving, setReplySaving] = useState(false);
  type MessageChannel = 'WhatsApp' | 'SMS' | 'Email';
  type ChannelFilter = 'All' | MessageChannel;
  const channelOptions: ChannelFilter[] = ['All', 'WhatsApp', 'SMS', 'Email'];
  const [channel, setChannel] = useState<ChannelFilter>('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Message | undefined>(undefined);
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeChannel, setComposeChannel] = useState<'WhatsApp' | 'SMS' | 'Email'>('WhatsApp');
  const [composeError, setComposeError] = useState('');
  const [retryMessageId, setRetryMessageId] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setMessageItems(liveMessages);
    setSelected((current) => current && liveMessages.some((message) => message.id === current.id)
      ? liveMessages.find((message) => message.id === current.id)
      : liveMessages[0]);
  }, [liveMessages]);

  const filtered = messageItems.filter(
    (m) =>
      (channel === 'All' || m.channel === channel) &&
      (m.from.toLowerCase().includes(search.toLowerCase()) ||
        m.subject.toLowerCase().includes(search.toLowerCase()) ||
        m.preview.toLowerCase().includes(search.toLowerCase()))
  );

  const channelIcons: Record<MessageChannel, React.ReactNode> = {
    WhatsApp: <MessageSquare size={14} />,
    SMS: <Smartphone size={14} />,
    Email: <Mail size={14} />,
  };

  const channelColors: Record<MessageChannel, React.ComponentProps<typeof Badge>['variant']> = {
    WhatsApp: 'green',
    SMS: 'blue',
    Email: 'orange',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5">
        <div className="w-2 h-2 rounded-full bg-slate-500" />
        <p className="text-xs text-slate-600">Email sends through the organisation’s verified Resend connection. WhatsApp and SMS remain draft-only until their delivery adapters are enabled.</p>
      </div>

      {/* Channel filter + compose buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {channelOptions.map((c) => (
            <button
              key={c}
              onClick={() => setChannel(c)}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
                channel === c ? 'bg-brand-600 text-white' : 'bg-white border border-gray-200 text-gray-500 hover:bg-gray-50'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setComposeError(''); setComposeChannel('WhatsApp'); setComposeOpen(true); }}
            className="flex items-center gap-1.5 bg-emerald-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition-colors"
          >
            <MessageSquare size={14} /> Send WhatsApp
          </button>
          <button
            onClick={() => { setComposeError(''); setComposeChannel('SMS'); setComposeOpen(true); }}
            className="flex items-center gap-1.5 bg-blue-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Smartphone size={14} /> Send SMS
          </button>
          <button
            onClick={() => { setComposeError(''); setComposeChannel('Email'); setComposeOpen(true); }}
            className="flex items-center gap-1.5 bg-orange-500 text-white text-sm font-medium px-3 py-1.5 rounded-lg hover:bg-orange-600 transition-colors"
          >
            <Mail size={14} /> Send Email
          </button>
        </div>
      </div>

      {/* Messages: list + detail */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* List */}
        <Card className="lg:col-span-1">
          <CardHeader title="Inbox" subtitle={`${filtered.length} messages`} action={
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-2 py-1">
              <Search size={12} className="text-gray-400" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="bg-transparent text-xs outline-none w-24" />
            </div>
          } />
          <CardBody className="p-0 max-h-96 overflow-y-auto">
            {filtered.map((m) => (
              <div
                key={m.id}
                onClick={() => setSelected(m)}
                className={`px-4 py-3 border-b border-gray-50 cursor-pointer transition-colors ${
                  selected?.id === m.id ? 'bg-blue-50/40' : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex items-start gap-2">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    m.channel === 'WhatsApp' ? 'bg-emerald-50 text-emerald-600' :
                    m.channel === 'SMS' ? 'bg-blue-50 text-blue-600' :
                    'bg-orange-50 text-orange-600'
                  }`}>
                    {channelIcons[m.channel]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-700 truncate">{m.from}</p>
                      <span className="text-[10px] text-gray-400 shrink-0 ml-2">{m.time}</span>
                    </div>
                    <p className="text-xs text-gray-500 truncate mt-0.5">{m.subject}</p>
                    <p className="text-xs text-gray-400 truncate mt-0.5">{m.preview}</p>
                  </div>
                  {m.unread && <div className="w-2 h-2 rounded-full bg-blue-500 mt-1 shrink-0" />}
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

        {/* Detail */}
        <Card className="lg:col-span-2">
          {selected && (
            <>
              <CardHeader title={selected.subject} subtitle={`From ${selected.from} via ${selected.channel}`} action={
                <Badge variant={channelColors[selected.channel]}>{selected.channel}</Badge>
              } />
              <CardBody>
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span className="font-medium text-gray-700">{selected.from}</span>
                    <span>→</span>
                    <span>{selected.to}</span>
                    <span className="text-gray-400 ml-auto">{selected.time}</span>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-sm text-gray-600">{selected.preview}</p>
                  </div>
                  <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                    <div className="flex-1 flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
                      <input value={replyBody} onChange={(event) => setReplyBody(event.target.value)} placeholder="Write a reply…" className="bg-transparent text-sm outline-none flex-1 text-gray-600" />
                      <Send size={16} className="text-gray-400" />
                    </div>
                    <button disabled={!replyBody.trim() || replySaving} onClick={async () => {
                      if (!selected || !replyBody.trim()) return;
                      setReplySaving(true);
                      try {
                        const subjectLine = selected.subject.startsWith('Re:') ? selected.subject : 'Re: ' + selected.subject;
                        const saved = await create('messages', { subject: subjectLine, content: 'To: ' + selected.from + '\n\n' + replyBody.trim(), message_type: selected.channel.toLowerCase(), status: 'draft' });
                        const item = { id: saved.id, channel: selected.channel, from: 'BuildFlow', to: selected.from, subject: subjectLine, preview: replyBody.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), unread: false } as (typeof messages)[number];
                        setMessageItems(current => [item, ...current]); setSelected(item); setReplyBody('');
                      } catch (error) { window.alert(error instanceof Error ? error.message : 'Unable to save reply.'); }
                      finally { setReplySaving(false); }
                    }} className="bg-brand-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-brand-700 transition-colors disabled:opacity-50">
                      {replySaving ? 'Saving…' : 'Save reply'}
                    </button>
                  </div>
                </div>
              </CardBody>
            </>
          )}
        </Card>
      </div>

      {/* Compose modal */}
      {composeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setComposeOpen(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <h3 className="text-base font-semibold text-gray-800">Compose {composeChannel}</h3>
              <button onClick={() => setComposeOpen(false)} className="text-gray-400 hover:text-gray-600 text-sm">Cancel</button>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                <div className="w-2 h-2 rounded-full bg-slate-500" />
                <p className="text-xs text-slate-700">{composeChannel === 'Email' ? 'This sends a real email using your organisation’s connected Resend account.' : `${composeChannel} is saved as a draft; external delivery is not enabled yet.`}</p>
              </div>
              {composeError && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{composeError}</p>}
              <input value={recipient} onChange={(event) => { setRecipient(event.target.value); setRetryMessageId(null); }} placeholder="To: recipient name or number" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-400" />
              <input value={subject} onChange={(event) => { setSubject(event.target.value); setRetryMessageId(null); }} placeholder="Subject" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-400" />
              <textarea value={messageBody} onChange={(event) => { setMessageBody(event.target.value); setRetryMessageId(null); }} placeholder="Type your message..." rows={4} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-brand-400 resize-none" />
              <div className="flex items-center justify-end gap-2">
                <button onClick={() => setComposeOpen(false)} className="text-sm font-medium text-gray-500 px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50">Cancel</button>
                <button disabled={sending || !recipient.trim() || !messageBody.trim()} onClick={async () => {
                  if (!recipient.trim() || !messageBody.trim()) return;
                  setComposeError('');
                  if (composeChannel === 'Email') {
                    if (!membership?.organization_id) { setComposeError('An active organisation membership is required to send email.'); return; }
                    setSending(true);
                    try {
                      const { data, error: invokeError } = await supabase.functions.invoke('send-communication', {
                        body: retryMessageId
                          ? { organization_id: membership.organization_id, message_id: retryMessageId }
                          : { organization_id: membership.organization_id, recipient: recipient.trim(), subject: subject.trim() || 'BuildFlow message', content: messageBody.trim() },
                      });
                      if (invokeError || data?.error) { setRetryMessageId(data?.message_id ?? null); setComposeError(data?.error || invokeError?.message || 'Email could not be sent.'); return; }
                      const item = { id: data.message_id, channel: 'Email', from: 'BuildFlow', to: recipient.trim(), subject: subject.trim() || 'BuildFlow message', preview: messageBody.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), unread: false } as (typeof messages)[number];
                      setMessageItems(current => [item, ...current.filter(existing => existing.id !== item.id)]); setSelected(item); setRetryMessageId(null);
                      setRecipient(''); setSubject(''); setMessageBody(''); setComposeOpen(false);
                    } catch (error) { setComposeError(error instanceof Error ? error.message : 'Email could not be sent.'); }
                    finally { setSending(false); }
                    return;
                  }
                  try {
                    const saved = await create('messages', { subject: subject.trim() || `${composeChannel} message`, content: `To: ${recipient.trim()}\\n\\n${messageBody.trim()}`, message_type: composeChannel.toLowerCase(), status: 'draft' });
                    const item = { id: saved.id, channel: composeChannel, from: 'BuildFlow', to: recipient.trim(), subject: subject.trim() || `${composeChannel} message`, preview: messageBody.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), unread: false } as (typeof messages)[number];
                    setMessageItems(current => [item, ...current]); setSelected(item);
                    setRecipient(''); setSubject(''); setMessageBody(''); setComposeOpen(false);
                  } catch (error) { setComposeError(error instanceof Error ? error.message : 'Unable to save this draft.'); }
                }} className="flex items-center gap-1.5 bg-brand-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-brand-700 disabled:opacity-50">
                  <Send size={14} /> {sending ? 'Sending…' : composeChannel === 'Email' ? (retryMessageId ? 'Retry email' : 'Send email') : `Save ${composeChannel} draft`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
