import { CCardBody, CCol, CRow } from '@coreui/react';
import { StatTile } from '../../dashboard/StatTile';
import { TileIcon } from '../../dashboard/TileIcon';

export const ItogSum = ({ data }) => {
    const tiles = [
        { accent: '#2eb85c', icon: <TileIcon name="cash" />, label: 'Сумма', value: data?.sum },
        { accent: '#2982cc', icon: <TileIcon name="calendar" />, label: data?.rng, value: data?.day },
        { accent: '#f9b115', icon: <TileIcon name="shop" />, label: 'Магазины', value: data?.org },
        { accent: '#6f42c1', icon: <TileIcon name="fastfood" />, label: 'Продукты', value: data?.prod },
    ];

    return (
        <CCardBody>
            <CRow xs={{ gutter: 4 }}>
                {tiles.map(tile => (
                    <CCol key={tile.label} xs={12} sm={6} xl={4} xxl={3}>
                        <StatTile accent={tile.accent} icon={tile.icon} label={tile.label} value={tile.value} />
                    </CCol>
                ))}
            </CRow>
        </CCardBody>
    );
};
