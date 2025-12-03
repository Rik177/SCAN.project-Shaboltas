import { useState, useEffect } from "react";

import s from './Select.module.css'

interface SelectProps {
    options: string[];
    placeholder?: string;
    value?: string;
    onChange?: (value: string) => void;
}

const Select: React.FC<SelectProps> = ({ options, placeholder, value, onChange }) => {
    const [opt, setOpt] = useState<string>(value || options[0] || '');
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (value !== undefined) {
            setOpt(value);
        }
    }, [value]);

    const handleSelect = (option: string) => { 
        setOpt(option);
        setOpen(false);
        if (onChange) {
            onChange(option);
        }
    }

    return (
        <div className={ s.customSelect }>
            <button type="button" className={ s.customSelect__trigger } onClick={() => setOpen(!open)}>
                {opt ? opt : placeholder}
            </button>

            <div className={`${s.customSelect__list} ${open && s.customSelect__list_open}`}>
                {options.map((option) => (
                    <div
                        key={option}
                        className={s.customSelect__option}
                        onClick={() => handleSelect(option)}
                    >
                        {option}
                    </div>
                )) }
            </div>

        </div>
    )
}

export default Select;