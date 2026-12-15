// Court and football pitch interactive map views for availability selection.
import type { CSSProperties } from 'react'
import { Info, Wrench } from 'lucide-react'
import { t, ltr } from '../../i18n'
import {
  BadmintonMapCourt,
  MapWatermark,
  OverlapHatch,
  PadelMapCourt,
  PitchSurface,
} from '../../assets/illustrations/booking'
import {
  BADMINTON_MAINTENANCE_COURT,
  PITCH_ZONES,
  VENUE,
  footballZone,
  overlapsFootballBlock,
  slots,
} from '../../domain/venue'
import type { Draft, FootballFormat, MemberRule, Sport, ZoneId } from '../../domain/venue'
import { sar } from '../../domain/format'
import { courtLabel, padelCourtName } from '../../ui/labels'
import { haptic } from '../../platform/haptics'

const courtCaption = (sport: Sport, index: number) => (sport === 'padel' ? padelCourtName(index) : courtLabel(index))
const courtsOf = (sport: Sport) => Array.from({ length: VENUE[sport].courts }, (_, i) => i)

const pitchName = (zone: ZoneId, format: FootballFormat) =>
  format === 'Full Pitch' && zone === 'north'
    ? t('pitch.full')
    : zone === 'southwest' && format === '7-a-side'
      ? t('pitch.south')
      : zone === 'north'
        ? t('pitch.north')
        : zone === 'southwest'
          ? t('pitch.sw')
          : t('pitch.se')

export function CourtMap({
  draft,
  member,
  onPickCourt,
  courtNotice,
  onPickNextTime,
}: {
  draft: Draft
  member: MemberRule
  onPickCourt: (court: number) => void
  courtNotice: { time: string; court: number; nextTime: string } | null
  onPickNextTime: (time: string) => void
}) {
  const sport = draft.sport as 'padel' | 'badminton'
  const courts = courtsOf(sport)
  const blocked = (index: number) => sport === 'badminton' && index === BADMINTON_MAINTENANCE_COURT

  return (
    <section className="schedule-panel booking-map">
      <div className="schedule-heading">
        <h2>{t('map.' + sport)}</h2>
        <span>{t('map.' + sport + 'Note')}</span>
      </div>
      <div className="map-board">
        <MapWatermark sport={sport} />
        <div className="map-label">
          <span>{t('map.' + sport + 'Small')}</span>
          <span>{ltr(VENUE[sport].metric)}</span>
        </div>
        <div className={`map-courts map-${sport}`} style={{ '--columns': courts.length } as CSSProperties}>
          {courts.map(index => {
            const on = draft.court === index
            const isBlocked = blocked(index)
            const openSlots = isBlocked
              ? []
              : slots({ ...draft, court: index }, member).filter(slot => slot.status === 'Available')
            const minRate = openSlots.length ? Math.min(...openSlots.map(slot => slot.rate)) : VENUE[sport].base
            return (
              <button
                type="button"
                key={index}
                aria-label={courtLabel(index)}
                aria-pressed={on}
                disabled={isBlocked}
                onClick={() => onPickCourt(index)}
              >
                <span className="map-court-label">
                  <b>{String(index + 1).padStart(2, '0')}</b>
                  {isBlocked ? (
                    <Wrench size={15} aria-hidden="true" />
                  ) : (
                    <small>{on ? t('map.selected') : t('map.available')}</small>
                  )}
                </span>
                {sport === 'padel' ? (
                  <PadelMapCourt selected={on} court={index} />
                ) : (
                  <BadmintonMapCourt selected={on} closed={isBlocked} court={index} />
                )}
                {sport === 'padel' && <span className="map-court-name">{courtCaption(sport, index)}</span>}
                <span className="map-court-meta">
                  {isBlocked
                    ? t('map.maintLabel')
                    : t('map.courtMeta', { count: openSlots.length, price: sar(minRate) })}
                </span>
              </button>
            )
          })}
        </div>
      </div>
      {courtNotice && (
        <p className="schedule-notice court-switch-notice" role="status">
          <Info size={16} />
          <span>{t('map.timeUnavailable', { time: ltr(courtNotice.time), court: courtLabel(courtNotice.court) })}</span>
          {courtNotice.nextTime && (
            <button type="button" className="pill" onClick={() => onPickNextTime(courtNotice.nextTime)}>
              {t('map.nextSlot', { time: ltr(courtNotice.nextTime) })}
            </button>
          )}
        </p>
      )}
    </section>
  )
}

export function PitchMap({ draft, update }: { draft: Draft; update: (patch: Partial<Draft>) => void }) {
  const busy = overlapsFootballBlock(draft.time, draft.duration)
  return (
    <section className="schedule-panel booking-map">
      <div className="schedule-heading">
        <h2>
          {t('pitchMap.map')}
          {draft.time ? ' · ' + ltr(draft.time) : ''}
        </h2>
        <span>{t('pitchMap.northArrow')}</span>
      </div>
      {busy && (
        <p className="schedule-notice">
          <Info size={16} /> {t('pitchMap.blocked')}
        </p>
      )}
      <div className="pitch-board" dir="ltr">
        <PitchSurface />
        {PITCH_ZONES.map(zone => {
          const { selectable, status } = footballZone(draft, zone)
          const className = { north: 'north', southwest: 'southwest', southeast: 'southeast' }[zone.id]
          return (
            <button
              type="button"
              key={zone.id}
              className={`pitch-zone ${className} ${busy && zone.id === 'southwest' ? 'zone-booked' : ''} ${draft.format === 'Full Pitch' && zone.id === 'north' ? 'pitch-full' : ''}`}
              disabled={!draft.time || !selectable}
              aria-pressed={draft.zone === zone.id}
              onClick={() => {
                haptic('select')
                update({ zone: zone.id })
              }}
            >
              {zone.id === 'southeast' && !selectable && draft.time && <OverlapHatch />}
              <strong>{pitchName(zone.id, draft.format)}</strong>
              <small>{draft.time ? t('zone.' + status) : t('pitchMap.chooseTime')}</small>
              {busy && zone.id === 'southwest' && draft.format === '7-a-side' && (
                <small>{t('pitchMap.reserved')}</small>
              )}
            </button>
          )
        })}
      </div>
      <div className="slot-legend pitch-legend">
        <span>{t('pitchMap.legendSelected')}</span>
        <span>{t('pitchMap.legendBlocked')}</span>
        <span>{t('pitchMap.legendBooked')}</span>
      </div>
      <p className="helper muted">{t('pitchMap.illustrative')}</p>
    </section>
  )
}
