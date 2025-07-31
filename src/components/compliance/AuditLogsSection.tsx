import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { FileText, Clock, Eye, Edit, Trash2, Plus } from 'lucide-react';

interface AuditLog {
  id: string;
  table_name: string;
  action: string;
  old_values: any;
  new_values: any;
  created_at: string;
}

const AuditLogsSection = () => {
  const { user } = useAuth();
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const fetchAuditLogs = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setAuditLogs(data || []);
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActionIcon = (action: string) => {
    switch (action) {
      case 'INSERT':
        return <Plus className="h-4 w-4 text-green-600" />;
      case 'UPDATE':
        return <Edit className="h-4 w-4 text-blue-600" />;
      case 'DELETE':
        return <Trash2 className="h-4 w-4 text-red-600" />;
      default:
        return <Eye className="h-4 w-4 text-gray-600" />;
    }
  };

  const getActionVariant = (action: string) => {
    switch (action) {
      case 'INSERT':
        return 'default';
      case 'UPDATE':
        return 'secondary';
      case 'DELETE':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const formatTableName = (tableName: string) => {
    return tableName.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const getChangedFields = (oldValues: any, newValues: any) => {
    if (!oldValues || !newValues) return [];
    
    const changes = [];
    const sensitiveFields = ['tax_id', 'license_number'];
    
    for (const key in newValues) {
      if (oldValues[key] !== newValues[key]) {
        const isSensitive = sensitiveFields.includes(key);
        changes.push({
          field: key,
          oldValue: isSensitive ? '***' : oldValues[key],
          newValue: isSensitive ? '***' : newValues[key],
          isSensitive
        });
      }
    }
    
    return changes;
  };

  return (
    <Card className="glass-card border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center">
            <FileText className="h-4 w-4 text-purple-600" />
          </div>
          Activity Log
        </CardTitle>
        <CardDescription>
          View your recent account activity and data changes for security and compliance purposes.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="max-h-96">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading activity logs...</p>
            </div>
          ) : auditLogs.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No activity logs yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 p-3 rounded-lg border border-border/50 bg-background/50"
                >
                  <div className="mt-1">
                    {getActionIcon(log.action)}
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant={getActionVariant(log.action)}>
                        {log.action}
                      </Badge>
                      <span className="text-sm font-medium">
                        {formatTableName(log.table_name)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(log.created_at).toLocaleString()}
                      </span>
                    </div>
                    
                    {log.action === 'UPDATE' && log.old_values && log.new_values && (
                      <div className="space-y-1">
                        {getChangedFields(log.old_values, log.new_values).map((change, index) => (
                          <div key={index} className="text-xs text-muted-foreground">
                            <span className="font-medium">{change.field}:</span>
                            {change.isSensitive ? (
                              <span className="ml-1">Changed (sensitive data)</span>
                            ) : (
                              <span className="ml-1">
                                "{change.oldValue}" → "{change.newValue}"
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    
                    {log.action === 'INSERT' && (
                      <div className="text-xs text-muted-foreground">
                        New record created
                      </div>
                    )}
                    
                    {log.action === 'DELETE' && (
                      <div className="text-xs text-muted-foreground">
                        Record deleted
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default AuditLogsSection;