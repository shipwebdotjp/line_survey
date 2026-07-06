import React from 'react';
import { Link } from 'react-router-dom';
import { formatHistoryDate } from '../../lib/dateUtils';
import type { ResponseHistoryItem } from './types';

interface Props {
  history: ResponseHistoryItem[] | null;
  emptyMessage?: string;
  surveyPublicId?: string;
}

const ResponseHistoryList: React.FC<Props> = ({ history, emptyMessage = 'まだ回答履歴がありません。', surveyPublicId }) => {
  if (!history || history.length === 0) {
    return (
      <div className="public-history-empty">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="public-history-list">
      {history.map((item, index) => (
        <div
          key={item.edit_token || `history-${index}-${item.submitted_at}`}
          className="public-history-item"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
            {item.survey_public_id && item.edit_token ? (
              <Link
                to={`/s/${item.survey_public_id}/r/${item.edit_token}${surveyPublicId ? `?public_id=${surveyPublicId}` : ''}`}
                className="public-history-link"
              >
                {item.survey_title || '削除済みアンケート'}
              </Link>
            ) : (
              <span className="public-history-static-title">
                {item.survey_title || '削除済みアンケート'}
              </span>
            )}

            <div className="public-history-meta">
              <div>
                回答日時: <time dateTime={item.submitted_at}>{formatHistoryDate(item.submitted_at)}</time>
              </div>
              {item.updated_at !== item.submitted_at && (
                <div>
                  更新日時: <time dateTime={item.updated_at}>{formatHistoryDate(item.updated_at)}</time>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ResponseHistoryList;
