import GlassFolder, { type ArtPreset, type FolderFile } from '@/components/ui/glass-folder-cards';

export interface WorkFolderGroup {
  id: string;
  label: string;
  platform: string;
  meta: string;
  art: ArtPreset;
  seed: number;
  files: Array<FolderFile & { projectId: string }>;
}

export const WORK_FOLDER_GROUPS: WorkFolderGroup[] = [
  {
    id: 'mobile-apps',
    label: 'Mobile Apps',
    platform: 'iOS & Android',
    meta: 'Dating · Chat · Lifestyle · 3 projects',
    art: 'ember',
    seed: 11,
    files: [
      { projectId: 'dating-app', name: 'Dating App UI', meta: 'iOS & Android · Figma', art: 'ember' },
      { projectId: 'chat-app', name: 'Real-Time Chat App', meta: 'Messaging · Motion', art: 'dusk' },
      { projectId: 'habit-app', name: 'Daily Focus App', meta: 'Lifestyle · UI Kit', art: 'aurora' },
    ],
  },
  {
    id: 'desktop-os',
    label: 'Desktop & OS',
    platform: 'macOS · Windows · iOS',
    meta: 'Browser UI · OS Concepts · 3 projects',
    art: 'glacier',
    seed: 7,
    files: [
      { projectId: 'browser-ui', name: 'Modern Browser UI', meta: 'macOS · Windows · iOS', art: 'glacier' },
      { projectId: 'windows-shell', name: 'Windows Workspace UI', meta: 'Desktop · Concept', art: 'aurora' },
      { projectId: 'macos-utility', name: 'macOS Menu Utility', meta: 'Native · Popover UI', art: 'dusk' },
    ],
  },
  {
    id: 'websites-saas',
    label: 'Websites & SaaS',
    platform: 'Web Applications',
    meta: 'URL Shortener · KOT · Gas Ops · 3 projects',
    art: 'verdant',
    seed: 19,
    files: [
      { projectId: 'url-shortener', name: 'URL Shortener App', meta: 'Web App · Analytics', art: 'verdant' },
      { projectId: 'kot-billing', name: 'KOT & Billing SaaS', meta: 'Restaurant · POS UI', art: 'ember' },
      { projectId: 'gas-warehouse', name: 'Gas Agency Warehouse', meta: 'Inventory · Web Ops', art: 'glacier' },
    ],
  },
];

export function WorkFolders({
  theme,
  onOpenCaseStudy,
}: {
  filter?: string;
  theme: 'light' | 'dark';
  onOpenCaseStudy: (projectId: string) => void;
}) {
  return (
    <div className="work-folders-grid work-folders-grid--three">
      {WORK_FOLDER_GROUPS.map((group, idx) => (
        <div key={group.id} className="work-folder-cell">
          <GlassFolder
            label={group.label}
            meta={group.meta}
            tone={theme}
            art={group.art}
            seed={group.seed}
            width={320}
            appearDelay={idx * 110}
            action="more"
            files={group.files.map(({ name, meta, art }) => ({ name, meta, art }))}
            menu={group.files.map((f) => ({
              label: `${f.name} →`,
              onSelect: () => onOpenCaseStudy(f.projectId),
            }))}
            onFileSelect={(file, index) => {
              const target =
                group.files[index] ??
                group.files.find((f) => f.name === file.name) ??
                group.files[0];
              if (target) onOpenCaseStudy(target.projectId);
            }}
          />
        </div>
      ))}
    </div>
  );
}
