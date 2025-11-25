import { useState } from "react";

import s from './Select.module.css'

const Select: React.FC = ({ options, placeholder }) => {
    const [opt, setOpt] = useState(options[0]);
    const [open, setOpen] = useState(false);

    const handleSelect = (option) => { 
        setOpt(option);
        setOpen(false);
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