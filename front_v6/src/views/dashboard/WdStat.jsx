import { CCol, CRow } from '@coreui/react';
import { StatTile } from './StatTile';
import { TileIcon } from './TileIcon';

export const WdStat = ({ data, card }) => {
    return (
        <CRow xs={{ gutter: 4 }} className="mb-4">
            <CCol xs={6} lg={4} xxl={2}>
                <StatTile accent="#2982cc" icon={<TileIcon name="cash" />} label="В кошельке" value={data?.cash} />
            </CCol>
            <CCol xs={6} lg={4} xxl={2}>
                <StatTile accent="#f9b115" icon={<TileIcon name="scale" />} label="Прибыль за год" value={data?.year} />
            </CCol>
            <CCol xs={6} lg={4} xxl={2}>
                <StatTile accent="#2eb85c" icon={<TileIcon name="bank" />} label="Сумма на карточках" value={data?.cards} />
            </CCol>
            <CCol xs={6} lg={4} xxl={2}>
                <StatTile accent="#321fdb" icon={<TileIcon name="pie" />} label={card?.one?.title || '—'} value={card?.one?.amount} />
            </CCol>
            <CCol xs={6} lg={4} xxl={2}>
                <StatTile accent="#e55353" icon={<TileIcon name="fire" />} label={card?.two?.title || '—'} value={card?.two?.amount} />
            </CCol>
            <CCol xs={6} lg={4} xxl={2}>
                <StatTile accent="#6f42c1" icon={<TileIcon name="library" />} label={card?.three?.title || '—'} value={card?.three?.amount} />
            </CCol>
        </CRow>
    );
};
