import { CCol, CRow } from '@coreui/react';
import { StatTile } from './StatTile';

export const WdProfit = ({ data }) => {
    const tiles = [
        { accent: '#1f9254', label: 'Год', value: data?.year },
        { accent: '#2eb85c', label: 'Месяц', value: data?.month },
        { accent: '#4fc07d', label: 'Неделю', value: data?.week },
        { accent: '#86dba4', label: 'День', value: data?.day },
    ];

    return (
        <div className="mb-4">
            <h6 className="mb-3">Доход</h6>
            <CRow xs={{ gutter: 4 }} className="mb-0">
                {tiles.map(tile => (
                    <CCol key={tile.label} xs={12} sm={6} xl={3}>
                        <StatTile accent={tile.accent} label={tile.label} value={tile.value} />
                    </CCol>
                ))}
            </CRow>
        </div>
    );
};
