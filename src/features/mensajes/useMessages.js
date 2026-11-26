import { useEffect, useRef, useState } from "react";
import { apiError } from "../../shared/api/apiError.js";
import {
  getCorrespondents,
  getMessages,
  sendMessage,
} from "./messageService.js";

export function useMessages(session, page, q = "", recipient = "") {
  const [messages, setMessages] = useState({
    loading: true,
    data: [],
    total: 0,
    totalPages: 0,
    error: "",
  });
  const [contacts, setContacts] = useState({
    loading: true,
    data: [],
    error: "",
  });
  const [attempt, setAttempt] = useState(0);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [notice, setNotice] = useState("");
  const request = useRef(null);
  const busy = useRef(false);
  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    const controller = new AbortController();
    setMessages({
      loading: true,
      data: [],
      total: 0,
      totalPages: 0,
      error: "",
    });
    getMessages(page, q, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted)
          setMessages({ loading: false, ...result, error: "" });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setMessages({
            loading: false,
            data: [],
            total: 0,
            totalPages: 0,
            error: apiError(error),
          });
      });
    return () => controller.abort();
  }, [session.token, page, q, attempt]);

  useEffect(() => {
    const controller = new AbortController();
    setContacts({ loading: true, data: [], error: "" });
    getCorrespondents(session.rol, recipient, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted)
          setContacts({ loading: false, data, error: "" });
      })
      .catch((error) => {
        if (!controller.signal.aborted)
          setContacts({ loading: false, data: [], error: apiError(error) });
      });
    return () => controller.abort();
  }, [session.token, session.rol, recipient, attempt]);

  async function send(recipient, content) {
    if (busy.current || session.rol !== "colectivo") return false;
    busy.current = true;
    setSending(true);
    setSendError("");
    setNotice("");
    const controller = new AbortController();
    request.current = controller;
    try {
      await sendMessage(recipient, content, controller.signal);
      if (controller.signal.aborted) return false;
      setNotice("Tu mensaje fue enviado. La colaboradora recibirá un aviso.");
      setAttempt((value) => value + 1);
      return true;
    } catch (error) {
      if (!controller.signal.aborted) setSendError(apiError(error));
      return false;
    } finally {
      busy.current = false;
      if (!controller.signal.aborted) setSending(false);
    }
  }
  return {
    messages,
    contacts,
    sending,
    sendError,
    notice,
    send,
    retry: () => setAttempt((value) => value + 1),
  };
}
