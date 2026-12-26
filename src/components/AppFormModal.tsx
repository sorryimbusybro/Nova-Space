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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-form-title"
    >
      <div
        className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-[#25272B] shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-black/[0.08] dark:border-white/[0.08] px-6 py-4">
          <h2
            id="app-form-title"
            className="font-display text-lg font-semibold text-[#141618] dark:text-white"
          >
            {editingApp ? `Edit ${editingApp.name}` : 'Add app shortcut'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#5F6368] hover:bg-black/[0.05] dark:text-[#A1A6AE] dark:hover:bg-white/[0.08]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 px-6 py-5" noValidate>
          <div>
            <label htmlFor="field-name" className="block text-xs font-medium text-[#111318] dark:text-[#F3F5F8] mb-1.5">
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
              placeholder="e.g. Khan Academy"
              className="h-11 w-full rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F4F5F6] dark:bg-[#1F2023] px-3.5 text-sm text-[#141618] dark:text-white focus:border-[#1FB863] focus:outline-none focus:ring-2 focus:ring-[#1FB863]/20"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-[#B91C1C] dark:text-[#F87171]">{errors.name}</p>
            )}
          </div>

          <div>
            <label htmlFor="field-url" className="block text-xs font-medium text-[#141618] dark:text-white mb-1.5">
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
              placeholder="e.g. khanacademy.org"
              className="h-11 w-full rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F4F5F6] dark:bg-[#1F2023] px-3.5 font-mono text-sm text-[#141618] dark:text-white focus:border-[#1FB863] focus:outline-none focus:ring-2 focus:ring-[#1FB863]/20"
            />
            {errors.url && (
              <p className="mt-1 text-xs text-[#B91C1C] dark:text-[#F87171]">{errors.url}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="field-category" className="block text-xs font-medium text-[#141618] dark:text-white mb-1.5">
                Category
              </label>
              <select
                id="field-category"
                value={draft.category}
                onChange={(e) => setDraft((d) => ({ ...d, category: e.target.value as AppCategory }))}
                className="h-11 w-full rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F4F5F6] dark:bg-[#1F2023] px-3 text-sm text-[#141618] dark:text-white focus:border-[#1FB863] focus:outline-none"
              >
                <option value="google">Google</option>
                <option value="social">Social</option>
                <option value="productivity">Productivity</option>
                <option value="media">Media</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            <div>
              <label htmlFor="field-space" className="block text-xs font-medium text-[#141618] dark:text-white mb-1.5">
                Workspace profile
              </label>
              <select
                id="field-space"
                value={draft.space}
                onChange={(e) => setDraft((d) => ({ ...d, space: e.target.value as SpaceProfile }))}
                className="h-11 w-full rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F4F5F6] dark:bg-[#1F2023] px-3 text-sm text-[#141618] dark:text-white focus:border-[#1FB863] focus:outline-none"
              >
                <option value="personal">Personal</option>
                <option value="work">Work</option>
                <option value="private">Private Vault</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="field-desc" className="block text-xs font-medium text-[#141618] dark:text-white mb-1.5">
              Short description
            </label>
            <input
              id="field-desc"
              type="text"
              value={draft.description}
              onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              placeholder="What do you use this app for?"
              className="h-11 w-full rounded-xl border border-black/[0.1] dark:border-white/[0.1] bg-[#F4F5F6] dark:bg-[#1F2023] px-3.5 text-sm text-[#141618] dark:text-white focus:border-[#1FB863] focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[#111318] dark:text-[#F3F5F8] mb-2">
              Tile color
            </span>
            <div className="flex flex-wrap gap-2">
              {ACCENT_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setDraft((d) => ({ ...d, accentHex: hex }))}
                  aria-label={`Select color ${hex}`}
                  aria-pressed={draft.accentHex === hex}
                  className={`h-8 w-8 rounded-lg transition-transform ${
                    draft.accentHex === hex
                      ? 'ring-2 ring-offset-2 ring-[#111318] dark:ring-[#F3F5F8] dark:ring-offset-[#15181D] scale-105'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <label className="flex items-center gap-2.5 text-sm text-[#141618] dark:text-[#E8EAED] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(draft.notificationsEnabled)}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, notificationsEnabled: e.target.checked }))
                }
                className="h-4 w-4 rounded border-black/20 accent-[#1FB863]"
              />
              <span>Enable reminder alerts for this app</span>
            </label>
            <label className="flex items-center gap-2.5 text-sm text-[#141618] dark:text-[#E8EAED] cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(draft.embeddable)}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, embeddable: e.target.checked }))
                }
                className="h-4 w-4 rounded border-black/20 accent-[#1FB863]"
              />
              <span>Allow inline container preview (if site supports frames)</span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-black/[0.08] dark:border-white/[0.08] pt-4 mt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 rounded-xl border border-black/[0.1] dark:border-white/[0.12] px-4 text-sm font-medium text-[#141618] dark:text-white hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 rounded-xl bg-[#1FB863] hover:bg-[#19A357] px-5 text-sm font-semibold text-[#0B1610] transition-colors"
            >
              {editingApp ? 'Save changes' : 'Add to space'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
