import * as XLSX from "xlsx";
import {
  type ConversationStatus,
  handoverText,
  type OrderStatus,
  type PaymentState,
} from "@vendeya/types";
import { limaDateString } from "../../db/query.ts";
import { OrderReads } from "../orders/index.ts";
import { inboundContacts } from "./summary.ts";

type ActivityReportParams = {
  tenantId: string;
  startDate: Date;
  endDate: Date;
};

type OrderReportParams = {
  tenantId: string;
  startDate?: Date;
  endDate?: Date;
  status?: OrderStatus;
};

const CONVERSATION_STATUS_LABELS: Record<ConversationStatus, string> = {
  active: "Asistente",
  human_takeover: "Equipo",
  closed: "Cerrada",
};

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  packed: "Empacado",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

const PAYMENT_STATE_LABELS: Record<PaymentState, string> = {
  unpaid: "Sin pagar",
  partial: "Pago parcial",
  paid: "Pagado",
};

const limaTime = (ms: number) =>
  new Date(ms).toLocaleString("es-PE", { timeZone: "America/Lima" });

function workbookOf(
  rows: Record<string, unknown>[],
  widths: number[],
  sheetName: string,
): ArrayBuffer {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet["!cols"] = widths.map((wch) => ({ wch }));
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  return XLSX.write(workbook, {
    type: "array",
    bookType: "xlsx",
  }) as ArrayBuffer;
}

export const ReportService = {
  /**
   * Every customer who wrote in the range, with who answers them now. The
   * customer's name is the business's customer with the same phone number.
   */
  generateActivityReport: async (params: ActivityReportParams) => {
    const { tenantId, startDate, endDate } = params;

    const conversations = await inboundContacts({
      tenantId,
      startMs: startDate.getTime(),
      endMs: endDate.getTime(),
    })
      .leftJoin("users as u", "u.id", "c.assigned_agent")
      .select((eb) => [
        "c.phone_number",
        "c.status",
        "c.handover_reason",
        "u.name as agent_name",
        eb.fn.countAll<number>().as("messages"),
        eb.fn.max<number>("m.created_at").as("last_message_at"),
        eb
          .selectFrom("customers as cu")
          .select("cu.name")
          .whereRef("cu.tenant_id", "=", "c.tenant_id")
          .whereRef("cu.phone", "=", "c.phone_number")
          .limit(1)
          .as("customer_name"),
      ])
      .groupBy(["m.channel_account_id", "m.phone_number"])
      .orderBy("last_message_at", "desc")
      .execute();

    const rows = conversations.map((conv, index) => ({
      "#": index + 1,
      Teléfono: conv.phone_number,
      Cliente: conv.customer_name ?? "",
      Mensajes: conv.messages,
      "Último mensaje": limaTime(conv.last_message_at),
      Atiende: CONVERSATION_STATUS_LABELS[conv.status as ConversationStatus],
      Agente: conv.agent_name ?? "",
      "Motivo de derivación": handoverText(conv.handover_reason ?? ""),
    }));

    return workbookOf(
      rows,
      [5, 15, 25, 10, 22, 10, 20, 30],
      limaDateString(startDate.getTime()),
    );
  },

  generateOrderReport: async (params: OrderReportParams) => {
    const { tenantId, startDate, endDate, status } = params;
    const orders = await OrderReads.list(tenantId, {
      status,
      startMs: startDate?.getTime(),
      endMs: endDate?.getTime(),
    });

    // Numbers, so a spreadsheet can add them up.
    const soles = (cents: number) => cents / 100;
    const rows = orders.map((order) => ({
      Pedido: order.number,
      Cliente: order.customer_name,
      Teléfono: order.customer_phone ?? "",
      Estado: ORDER_STATUS_LABELS[order.status],
      Pago: PAYMENT_STATE_LABELS[order.payment_state],
      "Subtotal (S/)": soles(order.subtotal_cents),
      "Envío (S/)": soles(order.delivery_fee_cents),
      "Total (S/)": soles(order.total_cents),
      "Pagado (S/)": soles(order.paid_cents),
      Origen: order.source === "assistant" ? "Asistente" : "Equipo",
      Fecha: limaTime(order.created_at),
    }));

    return workbookOf(
      rows,
      [10, 25, 15, 12, 10, 12, 10, 12, 12, 10, 20],
      startDate ? limaDateString(startDate.getTime()) : "Ordenes",
    );
  },
};
