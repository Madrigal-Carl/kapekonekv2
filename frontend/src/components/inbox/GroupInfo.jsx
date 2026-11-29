import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/Button'
import { IconX } from '@/components/ui/icons'
import { ROLE_LABELS } from '@/constants/roles'
import { useMe } from '@/hooks/useMe'
import { readOnlyNote } from './chatText'
import { ChatAvatar, InboxAvatar } from './InboxAvatar'

// Group Manager first, then you, then everyone else by name (Inbox.dc.html, Group info).
const rank = (m) => (m.role === 'Group Manager' ? 0 : m.you ? 1 : 2)

/**
 * Group info (Inbox.dc.html right panel, InboxGroupInfoMobile.dc.html): the group and its current members,
 * each with their role under the name. A side column on wide screens, over the chat below 1180px, full width on phones.
 * @param {{ chat: object, onClose: () => void }} props
 */
export function GroupInfo({ chat, onClose }) {
  const me = useMe()
  const close = useRef(null)
  useEffect(() => close.current?.focus(), [])

  const you = chat.leftAt ? [] : [{ id: me._id, name: me.name, initials: me.initials, avatarUrl: me.avatarUrl, role: ROLE_LABELS[me.role], you: true }]
  const members = [...you, ...chat.members].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name))

  return (
    <aside
      id="group-info"
      aria-label="Group info"
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      className="flex w-80 shrink-0 flex-col border-l border-sand-soft bg-white max-[1180px]:absolute max-[1180px]:inset-y-0 max-[1180px]:right-0 max-[1180px]:z-30 max-[1180px]:shadow-[-14px_0_30px_-18px_rgba(43,26,18,0.45)] max-[960px]:w-full max-[960px]:border-l-0"
    >
      <div className="flex h-[65px] shrink-0 items-center gap-2 border-b border-sand-soft pl-[18px] pr-2.5 max-[960px]:h-[60px]">
        <h2 className="flex-1 text-[15px] font-semibold">Group info</h2>
        <Button ref={close} variant="ghost" iconOnly aria-label="Close group info" onClick={onClose} className="rounded-full text-ink-2 hover:bg-crema hover:text-ink-2">
          <IconX aria-hidden="true" className="size-[18px]" strokeWidth={2.2} />
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="flex flex-col items-center border-b border-sand-soft px-[18px] pb-[18px] pt-[22px] text-center">
          <ChatAvatar chat={chat} px={64} className="size-16 rounded-[16px] text-xl" />
          <span className="mt-3 text-base font-semibold leading-[1.3]">{chat.name}</span>
          <span className="mt-0.5 text-[12.5px] text-ink-3">
            {chat.memberCount} {chat.memberCount === 1 ? 'member' : 'members'}
            {chat.leftAt && ' · you left'}
          </span>
        </div>
        {chat.leftAt && (
          <p role="note" className="mx-[18px] mt-3.5 rounded-md bg-cream px-3 py-2.5 text-[12.5px] leading-normal text-ink-2">
            {readOnlyNote(chat)}
          </p>
        )}
        <h3 className="px-[18px] pb-1.5 pt-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-3">Members</h3>
        <ul aria-label="Members" className="m-0 list-none px-2 pb-4">
          {members.map((m) => (
            <li key={m.id} className="flex items-center gap-3 rounded-lg px-2.5 py-2">
              <InboxAvatar initials={m.initials} colorId={m.id} avatarUrl={m.avatarUrl} px={38} className="size-[38px] text-xs" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="truncate text-sm font-semibold">{m.name}</span>
                  {m.you && <span className="shrink-0 rounded-full bg-sand-soft px-[7px] py-px text-[11px] font-semibold text-ink-2">You</span>}
                </span>
                <span className={m.role === 'Group Manager' ? 'text-[12.5px] text-manager-ink' : 'text-[12.5px] text-ink-3'}>{m.role}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}
