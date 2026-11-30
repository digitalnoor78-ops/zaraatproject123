import React, { useState } from 'react';
import { serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../../contexts/AuthContext';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../../lib/firebase';
import { deleteDocSafe, upsertDocSafe } from '../../services/firestoreService';
import type {
  ActivityLog,
  AIChatRecord,
  ContactInquiry,
  DiseaseDetectionRecord,
  FarmerRecord,
  FarmingRequest,
  FarmingRequestStatus,
  FeedbackEntry,
} from '../../types/zaraa';

interface AdminCommunitySectionProps {
  section: 'farmers' | 'requests' | 'feedback' | 'analytics' | 'profile';
  farmers: FarmerRecord[];
  requests: FarmingRequest[];
  inquiries: ContactInquiry[];
  feedback: FeedbackEntry[];
  aiChats: AIChatRecord[];
  diseaseRecords: DiseaseDetectionRecord[];
  logs: ActivityLog[];
  onRefresh: () => Promise<void>;
}

export function AdminCommunitySection({
  section,
  farmers,
  requests,
  inquiries,
  feedback,
  aiChats,
  diseaseRecords,
  logs,
  onRefresh,
}: AdminCommunitySectionProps) {
  const { user } = useAuth();
  const [farmerSearch, setFarmerSearch] = useState('');
  const [selectedFarmer, setSelectedFarmer] = useState<FarmerRecord | null>(null);
  const [reqFilter, setReqFilter] = useState<string>('All');
  const [activeReq, setActiveReq] = useState<FarmingRequest | null>(null);
  const [adminResp, setAdminResp] = useState('');
  const [reqStatus, setReqStatus] = useState<FarmingRequestStatus>('Reviewed');

  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [adminNotice, setAdminNotice] = useState('');

  if (section === 'farmers') {
    const filtered = farmers.filter((f) =>
      `${f.fullName} ${f.email} ${f.phone || ''} ${f.farmLocation || ''}`
        .toLowerCase()
        .includes(farmerSearch.toLowerCase())
    );
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Farmer Management</h1>
        <input
          type="text"
          value={farmerSearch}
          onChange={(e) => setFarmerSearch(e.target.value)}
          placeholder="Search farmers by name, email, phone, or location..."
          className="w-full max-w-md px-3.5 py-2 rounded-lg bg-[#F3ECE0] border border-[#D3C7AE] text-sm"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#D3C7AE] text-xs uppercase text-[#245746]">
                  <th className="p-4">Name</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D3C7AE]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-[#245746]">
                      No farmers found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((f) => (
                    <tr key={f.uid}>
                      <td className="p-4 font-semibold">{f.fullName}</td>
                      <td className="p-4 text-[#245746]">{f.email}</td>
                      <td className="p-4 text-[#245746] tabular-nums">{f.phone || '—'}</td>
                      <td className="p-4 text-xs font-mono">{f.status}</td>
                      <td className="p-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedFarmer(f)}
                          className="text-xs font-semibold underline"
                        >
                          Open Profile
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-4 bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">Farmer Profile Details</h2>
            {!selectedFarmer ? (
              <p className="text-sm text-[#245746]">Select a farmer from the table to inspect details and manage status.</p>
            ) : (
              <div className="space-y-3 text-sm">
                <div><span className="font-semibold">Name:</span> {selectedFarmer.fullName}</div>
                <div><span className="font-semibold">Email:</span> {selectedFarmer.email}</div>
                <div><span className="font-semibold">Phone:</span> {selectedFarmer.phone || '—'}</div>
                <div><span className="font-semibold">Location:</span> {selectedFarmer.farmLocation || '—'}</div>
                <div><span className="font-semibold">Farm Size:</span> {selectedFarmer.farmSizeAcres || '—'}</div>
                <div><span className="font-semibold">Primary Crops:</span> {selectedFarmer.primaryCrops || '—'}</div>
                <div>
                  <span className="font-semibold">Requests Submitted:</span>{' '}
                  {requests.filter((r) => r.userId === selectedFarmer.uid).length}
                </div>
                <div className="pt-3 border-t border-[#D3C7AE] space-y-2">
                  <label className="block text-xs font-semibold">Account Status</label>
                  <select
                    value={selectedFarmer.status}
                    onChange={async (e) => {
                      const nextStatus = e.target.value as FarmerRecord['status'];
                      await upsertDocSafe('farmers', selectedFarmer.uid, {
                        ...selectedFarmer,
                        status: nextStatus,
                        updatedAt: serverTimestamp(),
                      });
                      setSelectedFarmer({ ...selectedFarmer, status: nextStatus });
                      await onRefresh();
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
                  >
                    <option value="active">active</option>
                    <option value="inactive">inactive</option>
                    <option value="suspended">suspended</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (section === 'requests') {
    const filteredReqs =
      reqFilter === 'All' ? requests : requests.filter((r) => r.status === reqFilter);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-2xl font-bold">Farming Requests & Inquiries</h1>
          <select
            value={reqFilter}
            onChange={(e) => setReqFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#F3ECE0] border border-[#D3C7AE] text-xs font-semibold"
          >
            {['All', 'Pending', 'Reviewed', 'In Progress', 'Resolved', 'Closed'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {filteredReqs.length === 0 ? (
              <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-8 text-center text-sm text-[#245746]">
                No farming requests match the selected filter.
              </div>
            ) : (
              filteredReqs.map((req) => (
                <div key={req.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-sm">{req.subject}</div>
                    <span className="text-xs font-mono px-2.5 py-1 rounded bg-[#173F32] text-[#EDE6D6]">
                      {req.status}
                    </span>
                  </div>
                  <div className="text-xs text-[#245746]">
                    {req.farmerName} ({req.farmerEmail || req.userId}) · {req.category}
                  </div>
                  <p className="text-sm text-[#245746]">{req.message}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveReq(req);
                      setReqStatus(req.status);
                      setAdminResp(req.adminResponse || '');
                    }}
                    className="text-xs font-semibold underline"
                  >
                    Open & Respond
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="lg:col-span-5 bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">Request Response</h2>
            {!activeReq ? (
              <p className="text-sm text-[#245746]">Select a request to update its status and send an agronomy response.</p>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await upsertDocSafe('farmingRequests', activeReq.id, {
                    ...activeReq,
                    status: reqStatus,
                    adminResponse: adminResp,
                    updatedAt: serverTimestamp(),
                  });
                  setActiveReq(null);
                  await onRefresh();
                }}
                className="space-y-4"
              >
                <div className="text-sm font-semibold">{activeReq.subject}</div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Status</label>
                  <select
                    value={reqStatus}
                    onChange={(e) => setReqStatus(e.target.value as FarmingRequestStatus)}
                    className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Reviewed">Reviewed</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Closed">Closed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Agronomy Response</label>
                  <textarea
                    rows={4}
                    value={adminResp}
                    onChange={(e) => setAdminResp(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
                  />
                </div>
                <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
                  Save Status & Response
                </button>
              </form>
            )}

            {inquiries.length > 0 && (
              <div className="pt-4 border-t border-[#D3C7AE] space-y-2">
                <h3 className="font-display text-sm font-bold">Guest Contact Inquiries ({inquiries.length})</h3>
                {inquiries.slice(0, 5).map((inq) => (
                  <div key={inq.id} className="p-3 rounded-lg bg-[#EDE6D6] text-xs space-y-1">
                    <div className="font-semibold">{inq.subject}</div>
                    <div className="text-[#245746]">{inq.name} · {inq.email}</div>
                    <div>{inq.message}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (section === 'feedback') {
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Farmer Feedback</h1>
        <div className="space-y-3">
          {feedback.length === 0 ? (
            <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-8 text-center text-sm text-[#245746]">
              No farmer feedback submitted yet.
            </div>
          ) : (
            feedback.map((fb) => (
              <div key={fb.id} className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="font-bold text-sm">
                    {fb.farmerName} · <span className="font-mono">Rating {fb.rating}/5</span>
                  </div>
                  <p className="text-sm text-[#245746]">{fb.comment}</p>
                </div>
                <div className="flex items-center gap-3">
                  <select
                    value={fb.status}
                    onChange={async (e) => {
                      await upsertDocSafe('feedback', fb.id, {
                        ...fb,
                        status: e.target.value as FeedbackEntry['status'],
                      });
                      await onRefresh();
                    }}
                    className="px-2.5 py-1.5 rounded bg-[#EDE6D6] border border-[#D3C7AE] text-xs"
                  >
                    <option value="Reviewed">Reviewed</option>
                    <option value="Published">Published</option>
                    <option value="Archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteDocSafe('feedback', fb.id);
                      await onRefresh();
                    }}
                    className="text-xs font-semibold text-red-800 underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  if (section === 'analytics') {
    const chatCount = aiChats.filter((c) => c.mode !== 'voice').length;
    const voiceCount = aiChats.filter((c) => c.mode === 'voice').length;
    return (
      <div className="space-y-6">
        <h1 className="font-display text-2xl font-bold">Analytics & Reports</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-5">
            <div className="text-xs text-[#245746]">AI Text Chat Queries</div>
            <div className="font-mono text-2xl font-bold mt-1 tabular-nums">{chatCount}</div>
          </div>
          <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-5">
            <div className="text-xs text-[#245746]">Voice Guide Queries</div>
            <div className="font-mono text-2xl font-bold mt-1 tabular-nums">{voiceCount}</div>
          </div>
          <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-5">
            <div className="text-xs text-[#245746]">Leaf Disease Scans</div>
            <div className="font-mono text-2xl font-bold mt-1 tabular-nums">{diseaseRecords.length}</div>
          </div>
          <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-xl p-5">
            <div className="text-xs text-[#245746]">Pending Requests</div>
            <div className="font-mono text-2xl font-bold mt-1 tabular-nums">
              {requests.filter((r) => r.status === 'Pending').length}
            </div>
          </div>
        </div>

        <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-lg font-bold">Recent Administrative Activity Logs</h2>
          {logs.length === 0 ? (
            <p className="text-sm text-[#245746]">No administrative logs recorded yet.</p>
          ) : (
            <div className="divide-y divide-[#D3C7AE] text-sm">
              {logs.slice(0, 15).map((l) => (
                <div key={l.id} className="py-2.5 flex justify-between gap-4">
                  <span>
                    <strong>{l.action}</strong> {l.target ? `— ${l.target}` : ''}
                  </span>
                  <span className="text-xs text-[#245746]">
                    {l.actorEmail?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL
                      ? 'Zarkhez Studio'
                      : l.actorEmail || l.actorUid}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Admin Profile & RBAC Management
  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="font-display text-2xl font-bold">Admin Profile & Access Provisioning</h1>
      <div className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-2 text-sm">
        <div>
          <span className="font-semibold">Admin Identity:</span>{' '}
          {user?.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL
            ? 'Zarkhez Studio'
            : user?.displayName || 'Administrator'}
        </div>
        <div><span className="font-semibold">Account Status:</span> {user?.emailVerified ? 'Verified & Active' : 'Active'}</div>
      </div>

      {adminNotice && (
        <div className="p-3 rounded-xl bg-[#F3ECE0] border border-[#173F32]/30 text-sm">{adminNotice}</div>
      )}

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!newAdminUid.trim() || !newAdminEmail.trim()) return;
          await upsertDocSafe('admins', newAdminUid.trim(), {
            uid: newAdminUid.trim(),
            email: newAdminEmail.trim(),
            fullName: newAdminName.trim() || 'Administrator',
            role: 'admin',
            createdAt: serverTimestamp(),
          });
          setNewAdminUid('');
          setNewAdminEmail('');
          setNewAdminName('');
          setAdminNotice('Authorized administrator added to Firestore /admins collection.');
        }}
        className="bg-[#F3ECE0] border border-[#D3C7AE] rounded-2xl p-6 space-y-4"
      >
        <h2 className="font-display text-lg font-bold">Authorize Additional Administrator</h2>
        <p className="text-xs text-[#245746]">
          Add an existing verified Firebase Auth user UID to grant secure server-verified Admin Dashboard access.
        </p>
        <input
          type="text"
          required
          value={newAdminUid}
          onChange={(e) => setNewAdminUid(e.target.value)}
          placeholder="Firebase User UID"
          className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm font-mono"
        />
        <input
          type="email"
          required
          value={newAdminEmail}
          onChange={(e) => setNewAdminEmail(e.target.value)}
          placeholder="Verified Email Address"
          className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
        />
        <input
          type="text"
          value={newAdminName}
          onChange={(e) => setNewAdminName(e.target.value)}
          placeholder="Full Name"
          className="w-full px-3 py-2 rounded-lg bg-[#EDE6D6] border border-[#D3C7AE] text-sm"
        />
        <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#173F32] text-[#EDE6D6] text-xs font-semibold">
          Grant Admin Access
        </button>
      </form>
    </div>
  );
}
