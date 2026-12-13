import React from 'react';
import DatePicker from 'react-datepicker';
import { dateUtils } from '../../utils/func';
import './BigDatepicker.css'; // Файл со стилями из первого примера
import 'react-datepicker/dist/react-datepicker.css';

export const BigDatepicker = props => {
    return (
        <div className="big-datepicker-wrapper">
            <DatePicker {...props} wrapperClassName="big-datepicker" />
        </div>
    );
};

/** Значение модалки (наивная строка московского времени или Date) →
    Date-момент для пикера. Пусто — «сейчас». */
export const DatePicElem = ({ value, name, onChange }) => {
    const handleChange = created => {
        const syntheticEvent = {
            target: {
                name,
                value: created,
            },
        };
        onChange(syntheticEvent);
    };
    return (
        <BigDatepicker
            selected={dateUtils.fromMoscow(value) ?? new Date()}
            onChange={handleChange}
            dateFormat="dd-MM-yyyy"
            placeholderText="Выберите дату"
        />
    );
};

export const RangeDatePicker = ({ startDate, endDate, onChange }) => {
    const handleChange = update => {
        if (!update) {
            onChange([null, null]);
            return;
        }
        const [start, end] = update;
        onChange([start, end]);
    };
    return (
        <BigDatepicker
            selectsRange
            startDate={startDate}
            endDate={endDate}
            onChange={handleChange}
            timeFormat="HH:mm"
            dateFormat="dd-MM-yyyy"
            placeholderText="Выберите период"
            isClearable
        />
    );
};
