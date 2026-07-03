import React, { useEffect, useState } from 'react';
import { honorificApi } from '../../features/admin/lib/honorificApi';
import type { OwnerHonorificOption } from '../../features/admin/lib/honorificApi';
import AdminButton from '../../components/admin/AdminButton';
import { useToast } from '../../features/ui/ToastContext';
import { useConfirm } from '../../features/ui/ConfirmContext';

const AdminHonorificSettingsPage: React.FC = () => {
  const [options, setOptions] = useState<OwnerHonorificOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newHonorific, setNewHonorific] = useState('');
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const { showToast } = useToast();
  const confirm = useConfirm();

  const fetchOptions = async () => {
    try {
      setLoading(true);
      const data = await honorificApi.list();
      setOptions(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'データの取得に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOptions();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = newHonorific.trim();
    if (!value) return;

    try {
      setAdding(true);
      await honorificApi.create(value, options.length > 0 ? Math.max(...options.map(o => o.sort_order)) + 10 : 10);
      setNewHonorific('');
      showToast('敬称を追加しました', 'success');
      fetchOptions();
    } catch (err) {
      showToast(err instanceof Error ? err.message : '追加に失敗しました', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!(await confirm({ message: 'この敬称を削除してもよろしいですか？', danger: true }))) {
      return;
    }

    try {
      await honorificApi.delete(id);
      showToast('敬称を削除しました', 'success');
      fetchOptions();
    } catch (err) {
      showToast(err instanceof Error ? err.message : '削除に失敗しました', 'error');
    }
  };

  const handleStartEdit = (option: OwnerHonorificOption) => {
    setEditingId(option.id);
    setEditingValue(option.honorific);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingValue('');
  };

  const handleUpdate = async (id: number) => {
    const value = editingValue.trim();
    if (!value) return;

    try {
      await honorificApi.update(id, { honorific: value });
      setEditingId(null);
      showToast('敬称を更新しました', 'success');
      fetchOptions();
    } catch (err) {
      showToast(err instanceof Error ? err.message : '更新に失敗しました', 'error');
    }
  };

  return (
    <div>
      <div className="admin-page-header">
        <h1>敬称設定</h1>
      </div>

      <div className="admin-card mb-8">
        <div className="admin-card-header">
          <h3>新規追加</h3>
        </div>
        <div className="admin-card-body">
          <form onSubmit={handleAdd} className="admin-form-inline">
            <div className="admin-form-group" style={{ flex: 1, marginBottom: 0 }}>
              <input
                type="text"
                className="admin-input"
                placeholder="例: 様"
                value={newHonorific}
                onChange={(e) => setNewHonorific(e.target.value)}
                disabled={adding}
              />
            </div>
            <AdminButton type="submit" variant="primary" disabled={adding || !newHonorific.trim()}>
              追加
            </AdminButton>
          </form>
        </div>
      </div>

      <div className="admin-card">
        <div className="admin-card-header">
          <h3>敬称一覧</h3>
        </div>
        <div className="admin-card-body">
          {loading ? (
            <p>読み込み中...</p>
          ) : error ? (
            <div className="admin-error-message">{error}</div>
          ) : options.length === 0 ? (
            <p>独自設定された敬称はありません。デフォルトの敬称（さん、様、先生）が使用されます。</p>
          ) : (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>敬称</th>
                    <th>アクション</th>
                  </tr>
                </thead>
                <tbody>
                  {options.map((option) => (
                    <tr key={option.id}>
                      <td>
                        {editingId === option.id ? (
                          <input
                            type="text"
                            className="admin-input"
                            style={{ margin: 0 }}
                            value={editingValue}
                            onChange={(e) => setEditingValue(e.target.value)}
                            autoFocus
                          />
                        ) : (
                          option.honorific
                        )}
                      </td>
                      <td>
                        <div className="admin-table-actions">
                          {editingId === option.id ? (
                            <>
                              <AdminButton
                                onClick={() => handleUpdate(option.id)}
                                variant="primary"
                                size="sm"
                              >
                                保存
                              </AdminButton>
                              <AdminButton
                                onClick={handleCancelEdit}
                                variant="outline"
                                size="sm"
                              >
                                キャンセル
                              </AdminButton>
                            </>
                          ) : (
                            <>
                              <AdminButton
                                onClick={() => handleStartEdit(option)}
                                variant="outline"
                                size="sm"
                              >
                                編集
                              </AdminButton>
                              <AdminButton
                                onClick={() => handleDelete(option.id)}
                                variant="danger"
                                size="sm"
                              >
                                削除
                              </AdminButton>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      <p className="admin-help-text mt-4">
        ※ 独自設定した敬称は、デフォルトの敬称（さん、様、先生）よりも優先して表示されます。<br />
        ※ 重複する敬称は自動的に1つにまとめられます。
      </p>
    </div>
  );
};

export default AdminHonorificSettingsPage;
