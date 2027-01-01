import React, { useRef } from "react";
import JoditEditor from "jodit-react";

interface JoditTypeSafety {
  field: { name: string; value: string };
  form: { setFieldValue: (name: string, value: string) => void };  
}

const JoditEditorComponent:React.FC<JoditTypeSafety> = ({ field, form }) => {
  const editor = useRef(null);
  const config = {
    readonly: false,
    height: 100,
  };
  const handleChange = (newContent:string) => {
    if (newContent !== field.value) {
      form.setFieldValue(field.name, newContent);
    }
  };
  return (
    <JoditEditor
      ref={editor}
      value={field.value}
      config={config}
      tabIndex={1}
      onBlur={handleChange}
    />
  );
};

export default JoditEditorComponent;
