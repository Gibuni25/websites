import type { InterfaceCopy } from '../interface-copy';

export function PrivacyChoice({ copy, onChoice }: { copy: InterfaceCopy; onChoice: (accept: boolean) => void }) {
  return <><h2>{copy.preferencesTitle}</h2><p>{copy.preferencesText}</p><p className="fine-print">{copy.essential}</p>
    <div className="modal-actions">
      <button className="button button-outline" onClick={() => onChoice(false)}>{copy.decline}</button>
      <button className="button button-green" onClick={() => onChoice(true)}>{copy.allow}</button>
    </div></>;
}
