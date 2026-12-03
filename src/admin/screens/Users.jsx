import { useState } from 'react'
import { motion } from 'framer-motion'
import { useAdmin, uid } from '../state.jsx'
import { isDemoMode } from '../../api/mode.js'
import { ROLES, PERMS } from '../demo.js'
import { Ic, Btn, Badge, Demo, PageHead, Card, Modal, TextField, SelectField, ago, initials, ease } from '../ui.jsx'

export default function Users() {
  const { users, setUsers, toast, changePassword } = useAdmin()
  const [invite, setInvite] = useState(false)
  const [form, setForm] = useState({ email: '', role: 'Editor' })
  const [pw, setPw] = useState({ current: '', next: '' })
  const savePw = async () => {
    try { await changePassword(pw.current, pw.next); setPw({ current: '', next: '' }) }
    catch (e) { toast(e.message || 'Could not change the password', 'err') }
  }
  const send = () => {
    if (!form.email) return
    setUsers([...users, { id: 'u' + uid(), name: form.email.split('@')[0], email: form.email, role: form.role, status: 'Invited', last: '', demo: true }])
    setInvite(false); setForm({ email: '', role: 'Editor' }); toast('Invite added (demo — no email is sent)')
  }
  return (
    <div>
      <PageHead eyebrow="Settings" title="Users & roles" sub={isDemoMode() ? 'Demo mode: invites stay in this browser and are not emailed.' : 'Accounts that can sign in. Invites are stored here and are not emailed.'}>
        <Demo />
        <Btn variant="primary" icon="UserPlus" onClick={() => setInvite(true)}>Invite user</Btn>
      </PageHead>
      <Card pad={false} title={`${users.length} people`} icon="Users">
        <table className="a-table users">
          <thead><tr><th>User</th><th>Role</th><th className="hide-sm">Status</th><th className="hide-sm">Last active</th><th /></tr></thead>
          <tbody>
            {users.map((u, i) => (
              <motion.tr key={u.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, ease }}>
                <td><span className="a-user"><span className={`a-av ${u.you ? '' : 'soft'}`}>{initials(u.name)}</span><span><b>{u.name}{u.you && <Badge tone="blue">You</Badge>}</b><small>{u.email}</small></span></span></td>
                <td>{u.role === 'Owner' ? <Badge tone="orange"><Ic n="Star" size={11} />Owner</Badge> : (
                  <span className="a-select sm"><select value={u.role} onChange={(e) => { setUsers(users.map((x) => (x.id === u.id ? { ...x, role: e.target.value } : x))); toast(`${u.name} is now ${e.target.value}`) }}>{ROLES.filter((r) => r.name !== 'Owner').map((r) => <option key={r.name}>{r.name}</option>)}</select><Ic n="ChevronDown" size={14} /></span>
                )}</td>
                <td className="hide-sm"><Badge tone={u.status === 'Active' ? 'green' : 'orange'} dot>{u.status}</Badge></td>
                <td className="hide-sm a-muted">{u.last ? ago(u.last) : '—'}</td>
                <td>{!u.you && <button className="a-ic sm" title="Remove" onClick={() => setUsers(users.filter((x) => x.id !== u.id))}><Ic n="Trash2" size={15} /></button>}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </Card>
      <Card title="Roles & permissions" icon="ShieldCheck" className="mt" pad={false}>
        <div className="perm-wrap">
          <table className="a-table perm">
            <thead><tr><th>Permission</th>{ROLES.map((r) => <th key={r.name}>{r.name}</th>)}</tr></thead>
            <tbody>
              {PERMS.map((p) => (
                <tr key={p.k}><td>{p.t}</td>{ROLES.map((r) => <td key={r.name}>{r.perms.includes(p.k) ? <span className="perm-y"><Ic n="Check" size={14} /></span> : <span className="perm-n">—</span>}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="role-cards">{ROLES.map((r) => <div key={r.name}><b>{r.name}</b><small>{r.desc}</small><em>{users.filter((u) => u.role === r.name).length} user{users.filter((u) => u.role === r.name).length === 1 ? '' : 's'}</em></div>)}</div>
      </Card>
      <Card title="Your password" icon="KeyRound" className="mt">
        <div className="form-grid">
          <p className="a-hint">Change the password for the account you’re signed in with.{isDemoMode() ? ' In demo mode it only changes inside this browser.' : ''}</p>
          <div className="form-2">
            <TextField label="Current password" type="password" value={pw.current} onChange={(v) => setPw({ ...pw, current: v })} />
            <TextField label="New password" type="password" value={pw.next} onChange={(v) => setPw({ ...pw, next: v })} hint="At least 8 characters" />
          </div>
          <div><Btn icon="KeyRound" onClick={savePw}>Update password</Btn></div>
        </div>
      </Card>
      <Modal open={invite} onClose={() => setInvite(false)} title="Invite a user" footer={<><Btn variant="ghost" onClick={() => setInvite(false)}>Cancel</Btn><Btn variant="primary" icon="Send" onClick={send}>Send invite</Btn></>}>
        <div className="form-grid">
          <TextField label="Email address" type="email" value={form.email} placeholder="name@company.com" onChange={(v) => setForm({ ...form, email: v })} />
          <SelectField label="Role" value={form.role} onChange={(v) => setForm({ ...form, role: v })} options={ROLES.filter((r) => r.name !== 'Owner').map((r) => r.name)} hint={ROLES.find((r) => r.name === form.role)?.desc} />
        </div>
      </Modal>
    </div>
  )
}
