import React from 'react';
import { Form } from '@rjsf/mui';
import validator from '@rjsf/validator-ajv8';
import type { IChangeEvent } from '@rjsf/core';
import type { CustomValidator } from '@rjsf/utils';
import { surveyBuilderSchema, surveyBuilderUiSchema } from './builderSchema';
import type { QuestionsJSON } from './types';

interface SurveyBuilderProps {
  value: QuestionsJSON;
  onChange: (value: QuestionsJSON) => void;
}

const SurveyBuilder: React.FC<SurveyBuilderProps> = ({ value, onChange }) => {
  const validate: CustomValidator<QuestionsJSON> = (formData, errors) => {
    const names = new Set<string>();
    const duplicates = new Set<string>();

    formData?.pages?.forEach((page, pageIdx) => {
      page.elements?.forEach((element, elementIdx) => {
        if (element.name) {
          if (names.has(element.name)) {
            duplicates.add(element.name);
            errors.pages?.[pageIdx]?.elements?.[elementIdx]?.name?.addError(
              `質問名 "${element.name}" が重複しています。アンケート全体で一意にする必要があります。`
            );
          }
          names.add(element.name);
        }
      });
    });

    return errors;
  };

  const handleFormChange = (e: IChangeEvent<QuestionsJSON>) => {
    if (e.formData) {
      onChange(e.formData);
    }
  };

  return (
    <div className="survey-builder-container">
      <Form
        schema={surveyBuilderSchema}
        uiSchema={surveyBuilderUiSchema}
        validator={validator}
        customValidate={validate}
        formData={value}
        onChange={handleFormChange}
        liveValidate
        // Disable automatic submission
        children={<></>}
      />
    </div>
  );
};

export default SurveyBuilder;
