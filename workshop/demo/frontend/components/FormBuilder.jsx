import React, { useState } from 'react';
import styles from './FormBuilder.module.css';

const FormBuilder = ({ fields, onSubmit, submitLabel = "Submit" }) => {
  const [formData, setFormData] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSubmit) onSubmit(formData);
  };

  const renderField = (field) => {
    const commonProps = {
      name: field.name,
      id: field.name,
      required: field.required || false,
      placeholder: field.placeholder || '',
      value: formData[field.name] || '',
      onChange: handleChange
    };

    switch (field.type) {
      case 'textarea':
        return (
          <textarea
            {...commonProps}
            rows={field.rows || 4}
            className={styles.textarea}
          />
        );
      case 'select':
        return (
          <select {...commonProps} className={styles.select}>
            {field.options && field.options.map((opt, idx) => (
              <option key={idx} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        );
      case 'checkbox':
        return (
          <input
            type="checkbox"
            name={field.name}
            checked={!!formData[field.name]}
            onChange={handleChange}
            className={styles.checkbox}
          />
        );
      default:
        return (
          <input
            type={field.type || 'text'}
            {...commonProps}
            className={styles.input}
          />
        );
    }
  };

  return (
    <form className={styles.formBuilder} onSubmit={handleSubmit}>
      {fields && fields.map((field) => (
        <div key={field.name} className={styles.field}>
          {field.label && <label htmlFor={field.name} className={styles.label}>{field.label}</label>}
          {renderField(field)}
        </div>
      ))}
      <button type="submit" className={styles.submitButton}>{submitLabel}</button>
    </form>
  );
};

export default FormBuilder;
