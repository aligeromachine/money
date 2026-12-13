import { CCol, CRow } from '@coreui/react';
import { StatTile } from './StatTile';

export const WdBuy = ({ data }) => {

	// та же структура, что у «Доход» (WdProfit): оттенки от тёмного к светлому,
	// но в красной гамме — траты на графике тоже красные
	const tiles = [
		{ accent: '#b02a2a', label: 'Год', value: data?.year },
		{ accent: '#d63737', label: 'Месяц', value: data?.month },
		{ accent: '#e55353', label: 'Неделю', value: data?.week },
		{ accent: '#f08a8a', label: 'День', value: data?.day },
	];

	return (
		<div className="mb-4">
			<h6 className="mb-3">Траты</h6>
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
