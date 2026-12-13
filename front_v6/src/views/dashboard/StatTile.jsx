import { CCard, CCardBody } from '@coreui/react';
import st from './dashboard.module.css';

const money = value => Number(value ?? 0).toLocaleString('ru-RU');

export const StatTile = ({ accent = '#321fdb', icon, label, value }) => (
    <CCard className={st.tile} style={{ '--accent': accent }}>
        <CCardBody className="d-flex align-items-center justify-content-between gap-3 px-3 py-3">
            <div className="min-w-0">
                <div className={`${st.label} text-truncate`}>{label}</div>
                <div className={`${st.value} text-truncate`}>{money(value)}</div>
            </div>
            {icon && <div className={st.chip}>{icon}</div>}
        </CCardBody>
    </CCard>
);
