import React from 'react';
import { Form } from '@rjsf/mui';
import validator from '@rjsf/validator-ajv8';
import type { IChangeEvent } from '@rjsf/core';
import type { CustomValidator, FormValidation } from '@rjsf/utils';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { surveyBuilderSchema, surveyBuilderUiSchema } from './builderSchema';
import type { QuestionsJSON } from './types';

interface SurveyBuilderProps {
  value: QuestionsJSON;
  onChange: (value: QuestionsJSON) => void;
}

export const validateSurveyNames = (formData: QuestionsJSON | undefined, errors: FormValidation<QuestionsJSON>) => {
  const names = new Set<string>();

  formData?.pages?.forEach((page, pageIdx) => {
    page.elements?.forEach((element, elementIdx) => {
      if (typeof element.name === 'string') {
        if (names.has(element.name)) {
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

const SurveyBuilder: React.FC<SurveyBuilderProps> = ({ value, onChange }) => {
  const isDark = useMediaQuery('(prefers-color-scheme: dark)');
  const theme = createTheme({
    palette: {
      mode: isDark ? 'dark' : 'light',
    },
  });

  const validate: CustomValidator<QuestionsJSON> = (formData, errors) => {
    return validateSurveyNames(formData, errors);
  };

  const handleFormChange = (e: IChangeEvent<QuestionsJSON>) => {
    if (e.formData) {
      onChange(e.formData);
    }
  };

  return (
    <div className="survey-builder-container">
      <ThemeProvider theme={theme}>
        <Form
          schema={surveyBuilderSchema}
          uiSchema={surveyBuilderUiSchema}
          validator={validator}
          customValidate={validate}
          formData={value}
          onChange={handleFormChange}
          liveValidate
          tagName="div"
          // Disable automatic submission
          children={<></>}
        />
      </ThemeProvider>
    </div>
  );
};

export default SurveyBuilder;
