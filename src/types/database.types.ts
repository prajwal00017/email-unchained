export interface Template {
  id: string;
  name: string;
  subject: string;
  body_html: string;
  created_at: string;
  updated_at: string;
}

export interface RuleCondition {
  field: string;
  operator: 'eq' | 'neq' | 'contains' | 'gt' | 'lt';
  value: any;
}

export interface RuleConfig {
  send_once_per_user?: boolean;
}

export interface Rule {
  id: string;
  name: string;
  event_name: string;
  template_id: string;
  conditions: RuleCondition[];
  config: RuleConfig;
  is_active: boolean;
  created_at: string;
}

export interface EmailLog {
  id: string;
  rule_id: string | null;
  template_id: string | null;
  recipient_email: string;
  status: 'sent' | 'error';
  error_message: string | null;
  sent_at: string;
}

export interface EventLog {
  id: string;
  event_name: string;
  recipient_email: string | null;
  payload: Record<string, any>;
  processed_at: string;
}
