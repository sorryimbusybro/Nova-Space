import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ACCENT_SWATCHES } from '../data/seedData';
import type { AppCategory, AppEntry, AppInputDraft, SpaceProfile } from '../types/space';
import { validateAppInput } from '../utils/spaceLogic';

interface AppFormModalProps {
  open: boolean;
  editingApp: AppEntry | null;
  onClose: () => void;
  onSave: (draft: AppInputDraft, normalizedUrl: string, existingId?: string) => void;
}

const EMPTY_DRAFT: AppInputDraft = {
  name: '',
  url: '',
  category: 'custom',
  space: 'personal',
  accentHex: '#1FB863',
  description: '',
  note: '',
  notificationsEnabled: false,
  embeddable: false,
};

export const AppFormModal: React.FC<AppFormModalProps> = ({
  open,
  editingApp,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<AppInputDraft>(EMPTY_DRAFT);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      if (editingApp) {
        setDraft({
          name: editingApp.name,
          url: editingApp.url,
          category: editingApp.category,
          space: editingApp.space,
          accentHex: editingApp.accentHex,
          description: editingApp.description,
          note: editingApp.note ?? '',
          notificationsEnabled: editingApp.notificationsEnabled,
          embeddable: Boolean(editingApp.embeddable),
        });
      } else {
        setDraft(EMPTY_DRAFT);
      }
      setErrors({});
    }
  }, [open, editingApp]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateAppInput(draft);
    if (!res.ok || !res.normalizedUrl) {
      setErrors(res.errors);
      return;
    }
    onSave(draft, res.normalizedUrl, editingApp?.id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 p-0 sm:p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-form-title"
    >
      <div
        className="w-full max-w-lg rounded-t-[28px] sm:rounded-3xl bg-[#F6F7F8] dark:bg-[#1E2024] shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="sm:hidden mx-auto mt-3 h-1 w-10 rounded-full bg-black/[0.14] dark:bg-white/[0.18]"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between px-6 pt-4 pb-3 sm:pt-5">
          <h2
            id="app-form-title"
            className="font-display text-[19px] font-semibold tracking-tight text-[#141618] dark:text-[#F2F3F5]"
          >
            {editingApp ? `Edit ${editingApp.name}` : 'Add app shortcut'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.05] dark:bg-white/[0.07] text-[#525761] dark:text-[#A4ABB7] hover:bg-black/[0.09] dark:hover:bg-white/[0.12] transition"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 pb-6 pt-1" noValidate>
          <div>
            <label htmlFor="field-name" className="block text-[12px] font-medium text-[#646973] dark:text-[#8E95A2] mb-1.5">
              App name
            </label>
            <input
              id="field-name"
              type="text"
              value={draft.name}
              onChange={(e) => {
                setDraft((d) => ({ ...d, name: e.target.value }));
                setErrors((err) => ({ ...err, name: '' }));
              }}
              placeholder="Khan Academy"
              className="h-11 w-full rounded-xl bg-white dark:bg-[#282B31] px-3.5 text-sm text-[#141618] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-[#B91C1C] dark:text-[#F87171]">{errors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="field-url" className="block text-[12px] font-medium text-[#646973] dark:text-[#8E95A2] mb-1.5">
              Web address (URL)
            </label>
            <input
              id="field-url"
              type="text"
              value={draft.url}
              onChange={(e) => {
                setDraft((d) => ({ ...d, url: e.target.value }));
                setErrors((err) => ({ ...err, url: '' }));
              }}
              placeholder="khanacademy.org"
              className="h-11 w-full rounded-xl bg-white dark:bg-[#282B31] px-3.5 font-mono text-sm text-[#141618] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
            />
            {errors.url && (
              <p className="mt-1 text-xs text-[#B91C1C] dark:text-[#F87171]">{errors.url}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="field-category" className="block text-[12px] font-medium text-[#646973] dark:text-[#8E95A2] mb-1.5">
                Category
              </label>
              <select
                id="field-category"
                value={draft.category}
                onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value as AppCategory }))}
                className="h-11 w-full rounded-xl bg-white dark:bg-[#282B31] px-3.5 text-sm text-[#141618] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
              >
                <option value="google">Google</option>
                <option value="social">Social</option>
                <option value="productivity">Productivity</option>
                <option value="media">Media</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            <div>
              <label htmlFor="field-space" className="block text-[12px] font-medium text-[#646973] dark:text-[#8E95A2] mb-1.5">
                Space
              </label>
              <select
                id="field-space"
                value={draft.space}
                onChange={(e) => setDraft((d) => ({ ...d, space: e.target.value as SpaceProfile }))}
                className="h-11 w-full rounded-xl bg-white dark:bg-[#282B31] px-3.5 text-sm text-[#141618] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
              >
                <option value="personal">Personal</option>
                <option value="work">Work</option>
                <option value="private">Private Vault</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="field-desc" className="block text-[12px] font-medium text-[#646973] dark:text-[#8E95A2] mb-1.5">
              Short description
            </label>
            <input
              id="field-desc"
              type="text"
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              placeholder="What do you use this app for?"
              className="h-11 w-full rounded-xl bg-white dark:bg-[#282B31] px-3.5 text-sm text-[#141618] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1FB863]/45"
            />
          </div>

          <div>
            <span className="block text-[12px] font-medium text-[#646973] dark:text-[#8E95A2] mb-2">
              Tile color
            </span>
            <div className="flex flex-wrap gap-2.5">
              {ACCENT_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setDraft((d) => ({ ...d, accentHex: hex }))}
                  aria-label={`Select color ${hex}`}
                  aria-pressed={draft.accentHex === hex}
                  className={`h-8 w-8 rounded-full transition-transform ${
                    draft.accentHex === hex
                      ? 'ring-2 ring-offset-2 ring-[#141618] dark:ring-[#F2F3F5] dark:ring-offset-[#1E2024] scale-105'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <label className="flex items-center gap-2.5 text-[13.5px] text-[#141618] dark:text-[#ECEEF1] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(draft.notificationsEnabled)}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, notificationsEnabled: e.target.checked }))
                }
                className="h-4 w-4 rounded accent-[#1FB863]"
              />
              <span>Enable reminder alerts for this app</span>
            </label>
            <label className="flex items-center gap-2.5 text-[13.5px] text-[#141618] dark:text-[#ECEEF1] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(draft.embeddable)}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, embeddable: e.target.checked }))
                }
                className="h-4 w-4 rounded accent-[#1FB863]"
              />
              <span>Allow inline preview if site supports frames</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 pb-safe">
            <button
              type="button"
              onClick={onClose}
              className="h-10.5 rounded-full px-4.5 text-[13.5px] font-medium text-[#525761] dark:text-[#A4ABB7] hover:bg-black/[0.05] dark:hover:bg-white/[0.07]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10.5 rounded-full bg-[#1FB863] hover:bg-[#19A357] px-5 text-[13.5px] font-semibold text-[#07180E] active:scale-[0.97] transition"
            >
              {editingApp ? 'Save changes' : 'Add to home'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
