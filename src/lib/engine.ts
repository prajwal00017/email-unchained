import { supabase } from './supabase';
import { Rule, RuleCondition } from '@/types/database.types';
import { sendEmail } from './email';

export async function processEvent(eventName: string, recipientEmail: string | null, payload: any) {
  try {
    console.log(`Processing event: ${eventName} for ${recipientEmail}`);

    // 1. Log the event
    const { data: eventLog, error: eventLogError } = await supabase
      .from('event_logs')
      .insert({
        event_name: eventName,
        recipient_email: recipientEmail,
        payload: payload,
      })
      .select()
      .single();

    if (eventLogError) {
      console.error('Failed to log event:', eventLogError);
      // We can still try to process rules, but ideally we'd fail here.
    }

    // 2. Fetch active rules for this event
    const { data: rules, error: rulesError } = await supabase
      .from('rules')
      .select('*, templates(*)')
      .eq('event_name', eventName)
      .eq('is_active', true);

    if (rulesError || !rules) {
      console.error('Failed to fetch rules:', rulesError);
      return;
    }

    console.log(`Found ${rules.length} active rules for event: ${eventName}`);

    for (const rule of rules) {
      // 3. Evaluate conditions
      const conditionsMatch = evaluateConditions(rule.conditions || [], payload);
      if (!conditionsMatch) {
        console.log(`Rule ${rule.name} conditions did not match.`);
        continue;
      }

      // 4. Evaluate config (e.g., send once per user)
      if (rule.config?.send_once_per_user && recipientEmail) {
        // Use RPC or direct query to check if email already sent
        const { data: hasSent, error: checkError } = await supabase.rpc('has_received_email', {
          p_rule_id: rule.id,
          p_email: recipientEmail,
        });

        // Fallback if RPC doesn't exist: Query email_logs
        let alreadySent = false;
        if (checkError) {
          const { data: logs } = await supabase
            .from('email_logs')
            .select('id')
            .eq('rule_id', rule.id)
            .eq('recipient_email', recipientEmail)
            .eq('status', 'sent')
            .limit(1);
          if (logs && logs.length > 0) alreadySent = true;
        } else {
          alreadySent = hasSent;
        }

        if (alreadySent) {
          console.log(`Rule ${rule.name} config send_once_per_user blocked send for ${recipientEmail}.`);
          continue;
        }
      }

      // 5. Render Template
      if (!recipientEmail) {
         console.warn(`Rule ${rule.name} matched but no recipient_email provided in event.`);
         continue;
      }

      const template = rule.templates;
      if (!template) {
         console.warn(`Rule ${rule.name} has no valid template.`);
         continue;
      }

      const renderedSubject = renderTemplate(template.subject, payload);
      const renderedHtml = renderTemplate(template.body_html, payload);

      // 6. Send Email
      const emailResult = await sendEmail(recipientEmail, renderedSubject, renderedHtml);

      // 7. Log Email Send
      await supabase.from('email_logs').insert({
        rule_id: rule.id,
        template_id: template.id,
        recipient_email: recipientEmail,
        status: emailResult.success ? 'sent' : 'error',
        error_message: emailResult.success ? null : emailResult.error,
      });

      if (emailResult.success) {
        console.log(`Successfully sent email for rule ${rule.name} to ${recipientEmail}`);
      } else {
        console.error(`Failed to send email for rule ${rule.name}:`, emailResult.error);
      }
    }

  } catch (err) {
    console.error('Error processing event:', err);
  }
}

function evaluateConditions(conditions: RuleCondition[], payload: any): boolean {
  if (!conditions || conditions.length === 0) return true;

  for (const condition of conditions) {
    const value = getNestedValue(payload, condition.field);
    
    switch (condition.operator) {
      case 'eq':
        if (value !== condition.value) return false;
        break;
      case 'neq':
        if (value === condition.value) return false;
        break;
      case 'contains':
        if (typeof value !== 'string' || !value.includes(condition.value)) return false;
        break;
      case 'gt':
        if (typeof value !== 'number' || value <= condition.value) return false;
        break;
      case 'lt':
        if (typeof value !== 'number' || value >= condition.value) return false;
        break;
      default:
        // Unknown operator, fail safe
        return false;
    }
  }

  return true;
}

function getNestedValue(obj: any, path: string): any {
  if (!obj || !path) return undefined;
  
  // If the path explicitly starts with 'payload.', strip it for convenience
  // since the obj being passed IS the payload.
  let normalizedPath = path;
  if (normalizedPath.startsWith('payload.')) {
    normalizedPath = normalizedPath.substring(8); // remove 'payload.'
  }

  const parts = normalizedPath.split('.');
  let current = obj;
  for (const part of parts) {
    if (current === null || current === undefined) return undefined;
    current = current[part];
  }
  return current;
}

export function renderTemplate(templateString: string, variables: any): string {
  if (!templateString) return '';
  // Replaces {{variable.name}} with the value from variables object
  return templateString.replace(/\{\{([^}]+)\}\}/g, (match, path) => {
    const value = getNestedValue(variables, path.trim());
    return value !== undefined && value !== null ? String(value) : '';
  });
}
