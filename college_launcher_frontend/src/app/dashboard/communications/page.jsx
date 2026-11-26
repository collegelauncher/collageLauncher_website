"use client";

import React, { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/services/axios";
import { RiMessage2Line, RiWhatsappLine, RiMailLine, RiSendPlaneFill, RiSearchLine, RiCheckDoubleLine, RiUserLine } from "react-icons/ri";

export default function CommunicationsPage() {
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [messageContent, setMessageContent] = useState("");
  const [messageType, setMessageType] = useState("whatsapp");
  const messagesEndRef = useRef(null);
  const queryClient = useQueryClient();

  const { data: threadsData, isLoading: isLoadingThreads } = useQuery({
    queryKey: ["comm-threads"],
    queryFn: async () => {
      const { data } = await api.get("/super-admin/communications/threads");
      return data?.data || [];
    },
  });

  const { data: logsData, isLoading: isLoadingLogs } = useQuery({
    queryKey: ["comm-logs", selectedLeadId],
    queryFn: async () => {
      if (!selectedLeadId) return [];
      const { data } = await api.get(`/super-admin/communications/${selectedLeadId}`);
      return data?.data || [];
    },
    enabled: !!selectedLeadId,
  });

  const sendMutation = useMutation({
    mutationFn: async (payload) => {
      const { data } = await api.post(`/super-admin/communications/${selectedLeadId}/send`, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["comm-logs", selectedLeadId]);
      queryClient.invalidateQueries(["comm-threads"]);
      setMessageContent("");
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logsData]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!messageContent.trim() || !selectedLeadId) return;
    sendMutation.mutate({ type: messageType, content: messageContent });
  };

  const selectedThread = threadsData?.find(t => t.leadId?._id === selectedLeadId);

  return (
    <div className="flex h-[calc(100vh-100px)] bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
      {/* Sidebar: Threads */}
      <div className={`${selectedLeadId ? "hidden md:flex" : "flex"} flex-col w-full md:w-80 border-r border-gray-200 bg-gray-50/30`}>
        <div className="p-4 border-b border-gray-200 bg-white">
          <h2 className="text-lg font-bold text-gray-900">Inbox</h2>
          <div className="mt-3 relative">
            <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search leads..." 
              className="w-full pl-9 pr-3 py-2 bg-gray-100 border-none rounded-xl text-sm focus:ring-2 focus:ring-primary-500/20"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {isLoadingThreads ? (
            <div className="p-6 text-center text-gray-400 text-sm">Loading threads...</div>
          ) : threadsData?.length === 0 ? (
            <div className="p-6 text-center text-gray-400 text-sm">No conversations yet</div>
          ) : (
            threadsData?.map((thread) => (
              <div 
                key={thread._id}
                onClick={() => setSelectedLeadId(thread.leadId?._id)}
                className={`p-4 border-b border-gray-100 cursor-pointer transition-colors ${selectedLeadId === thread.leadId?._id ? "bg-primary-50 border-l-4 border-l-primary-500" : "hover:bg-gray-50"}`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 font-bold">
                    {thread.leadId?.name?.charAt(0) || "U"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <p className="text-sm font-semibold text-gray-900 truncate">{thread.leadId?.name || "Unknown Lead"}</p>
                      <span className="text-[10px] text-gray-400">
                        {new Date(thread.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      {thread.type === "whatsapp" ? <RiWhatsappLine className="text-green-500 text-xs shrink-0" /> : <RiMailLine className="text-blue-500 text-xs shrink-0" />}
                      <p className="text-xs text-gray-500 truncate">{thread.content}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className={`${!selectedLeadId ? "hidden md:flex" : "flex"} flex-1 flex-col bg-[#F9FAFB] relative`}>
        {!selectedLeadId ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <RiMessage2Line className="text-6xl mb-4 text-gray-200" />
            <p className="font-medium">Select a lead to view communication history</p>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="h-16 border-b border-gray-200 bg-white flex items-center px-6 gap-4 shrink-0 shadow-sm z-10">
              <button className="md:hidden p-2 -ml-2 text-gray-500" onClick={() => setSelectedLeadId(null)}>
                &larr;
              </button>
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                {selectedThread?.leadId?.name?.charAt(0) || "U"}
              </div>
              <div>
                <h3 className="font-bold text-gray-900">{selectedThread?.leadId?.name || "Unknown Lead"}</h3>
                <p className="text-xs text-gray-500">{selectedThread?.leadId?.phone || selectedThread?.leadId?.email || "No contact info"}</p>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {isLoadingLogs ? (
                <div className="text-center text-gray-400 text-sm">Loading messages...</div>
              ) : logsData?.length === 0 ? (
                <div className="text-center text-gray-400 text-sm mt-10">No messages yet. Send one below!</div>
              ) : (
                logsData?.map((msg) => {
                  const isOutbound = msg.direction === "outbound";
                  return (
                    <div key={msg._id} className={`flex ${isOutbound ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 shadow-sm ${
                        isOutbound 
                          ? msg.type === "whatsapp" ? "bg-green-100 text-green-900 rounded-tr-none" : "bg-primary-100 text-primary-900 rounded-tr-none" 
                          : "bg-white border border-gray-200 text-gray-800 rounded-tl-none"
                      }`}>
                        <div className="flex items-center gap-1.5 mb-1 opacity-70">
                          {msg.type === "whatsapp" ? <RiWhatsappLine className="text-xs" /> : <RiMailLine className="text-xs" />}
                          <span className="text-[10px] uppercase font-bold tracking-wider">{msg.type}</span>
                        </div>
                        <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        <div className="flex justify-end items-center gap-1 mt-1 opacity-60">
                          <span className="text-[10px]">{new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                          {isOutbound && <RiCheckDoubleLine className="text-xs" />}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Composer */}
            <div className="p-4 bg-white border-t border-gray-200 shrink-0">
              <form onSubmit={handleSend} className="flex items-end gap-3 max-w-4xl mx-auto">
                <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-primary-500/20 focus-within:border-primary-500 transition-all">
                  <div className="flex border-b border-gray-200 bg-white">
                    <button type="button" onClick={() => setMessageType("whatsapp")} className={`flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 ${messageType === "whatsapp" ? "text-green-600 border-b-2 border-green-500" : "text-gray-400 hover:text-gray-600"}`}>
                      <RiWhatsappLine className="text-sm" /> WhatsApp
                    </button>
                    <button type="button" onClick={() => setMessageType("email")} className={`flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 border-l border-gray-200 ${messageType === "email" ? "text-blue-600 border-b-2 border-blue-500" : "text-gray-400 hover:text-gray-600"}`}>
                      <RiMailLine className="text-sm" /> Email
                    </button>
                  </div>
                  <textarea
                    value={messageContent}
                    onChange={(e) => setMessageContent(e.target.value)}
                    placeholder={`Type your ${messageType} message...`}
                    className="w-full p-3 bg-transparent border-none resize-none focus:ring-0 text-sm h-20"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSend(e);
                      }
                    }}
                  />
                </div>
                <button
                  type="submit"
                  disabled={sendMutation.isPending || !messageContent.trim()}
                  className="w-12 h-12 rounded-xl bg-primary-600 hover:bg-primary-700 text-white flex items-center justify-center shadow-lg shadow-primary-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all shrink-0 mb-1"
                >
                  <RiSendPlaneFill className="text-xl" />
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
