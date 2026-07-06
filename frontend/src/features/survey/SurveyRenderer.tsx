import React, { useMemo, useEffect, useLayoutEffect, useRef } from 'react';
import { Model } from 'survey-core';
import { Survey } from 'survey-react-ui';
import { DefaultLight, DefaultDark } from 'survey-core/themes';
import 'survey-core/survey-core.min.css';

interface SurveyRendererProps {
  questions: Record<string, any>;
  onComplete?: (sender: Model) => void;
  onValueChanged?: (sender: Model, options: any) => void;
  isSubmitting?: boolean;
  initialValues?: Record<string, any>;
  readOnly?: boolean;
  isPublic?: boolean;
}

const SurveyRenderer: React.FC<SurveyRendererProps> = ({
  questions,
  onComplete,
  onValueChanged,
  isSubmitting = false,
  initialValues,
  readOnly = false,
  isPublic = false,
}) => {
  const survey = useMemo(() => {
    const model = new Model(questions);

    model.showCompletedPage = false;
    // 送信ボタンのラベル
    model.completeText = '回答を送信する';
    model.pageNextText = '次へ';
    model.pagePrevText = '戻る';
    if (readOnly) {
      model.mode = 'display';
    }
    return model;
  }, [questions, readOnly]);

  const appliedInitialValuesRef = useRef<{ survey: Model | null; signature: string }>({
    survey: null,
    signature: '',
  });

  useLayoutEffect(() => {
    const signature = JSON.stringify(initialValues ?? null);
    const alreadyApplied =
      appliedInitialValuesRef.current.survey === survey &&
      appliedInitialValuesRef.current.signature === signature;

    if (alreadyApplied) {
      return;
    }

    if (initialValues) {
      Object.entries(initialValues).forEach(([name, value]) => {
        if (value === undefined) {
          return;
        }

        if (survey.getQuestionByName(name)) {
          survey.setValue(name, value, false, false);
        }
      });
    }

    appliedInitialValuesRef.current = {
      survey,
      signature,
    };
  }, [survey, initialValues]);

  const isSubmittingRef = useRef(isSubmitting);
  useEffect(() => {
    isSubmittingRef.current = isSubmitting;
  }, [isSubmitting]);

  useEffect(() => {
    if (onValueChanged) {
      survey.onValueChanged.add(onValueChanged);
      return () => {
        survey.onValueChanged.remove(onValueChanged);
      };
    }
  }, [survey, onValueChanged]);

  useEffect(() => {
    if (!isPublic) {
      return;
    }

    const matcher = window.matchMedia('(prefers-color-scheme: dark)');
    const updateTheme = (e: MediaQueryListEvent | MediaQueryList) => {
      survey.applyTheme(e.matches ? DefaultDark : DefaultLight);
    };

    updateTheme(matcher);

    matcher.addEventListener('change', updateTheme);
    return () => {
      matcher.removeEventListener('change', updateTheme);
    };
  }, [survey, isPublic]);

  useEffect(() => {
    if (onComplete) {
      const wrappedOnComplete = (sender: Model) => {
        if (isSubmittingRef.current) return;
        onComplete(sender);
      };
      survey.onComplete.add(wrappedOnComplete);
      return () => {
        survey.onComplete.remove(wrappedOnComplete);
      };
    }
  }, [survey, onComplete]);

  const containerClassName = [
    isSubmitting ? 'survey-submitting' : '',
    isPublic ? 'public-survey-renderer' : ''
  ].filter(Boolean).join(' ');

  return (
    <div
      className={containerClassName}
      style={{ position: 'relative' }}
      aria-busy={isSubmitting}
    >
      <Survey model={survey} />
      {isSubmitting && (
        <div className="survey-submit-overlay">
          <div className="survey-submit-spinner" />
          <div className="survey-submit-text">送信中...</div>
        </div>
      )}
    </div>
  );
};

export default SurveyRenderer;
