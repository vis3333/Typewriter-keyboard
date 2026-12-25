import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, FolderArchive, Search } from 'lucide-react';
import { ALL_ANDROID_FILES, AndroidProjectFile, FILE_CATEGORIES } from '../androidProject';

interface SourceCodeExplorerProps {
  onDownloadZip: () => void;
  isExporting: boolean;
}

export function SourceCodeExplorer({ onDownloadZip, isExporting }: SourceCodeExplorerProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | AndroidProjectFile['category']>('All');
  const [query, setQuery] = useState('');
  const [selectedPath, setSelectedPath] = useState<string>(
    'app/src/main/java/com/typecraft/ime/ime/TypeCraftInputMethodService.kt',
  );
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const filteredFiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_ANDROID_FILES.filter((file) => {
      const catMatch = selectedCategory === 'All' || file.category === selectedCategory;
      const queryMatch =
        !q ||
        file.path.toLowerCase().includes(q) ||
        file.description.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [selectedCategory, query]);

  const activeFile = useMemo(
    () =>
      ALL_ANDROID_FILES.find((f) => f.path === selectedPath) ??
      filteredFiles[0] ??
      ALL_ANDROID_FILES[0],
    [selectedPath, filteredFiles],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleDownloadSingle = () => {
    const fileName = activeFile.path.split('/').pop() ?? 'file.txt';
    const blob = new Blob([activeFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const fileLines = activeFile.content.split('\n');

  return (
    <section id="source" className="border-t border-[#171717]/10 py-16 sm:py-20">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#57534E]">
              Native Android project · Kotlin &amp; Jetpack Compose · {ALL_ANDROID_FILES.length} source files + 8 WAV audio assets
            </p>
            <h2
              className="mt-2 text-3xl font-semibold tracking-tight text-[#171717] sm:text-4xl"
              style={{ fontFamily: 'var(--font-display)', textWrap: 'balance' }}
            >
              Complete Source Code &amp; APK Workflow
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#57534E]">
              Every Gradle script, manifest entry, DataStore repository, SoundPool audio engine,
              3D Compose keycap, and the GitHub Actions workflow is complete with zero placeholders.
            </p>
          </div>

          <button
            type="button"
            onClick={onDownloadZip}
            disabled={isExporting}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 text-sm font-medium text-[#F4F2EE] transition-colors hover:bg-[#2E2B28] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FolderArchive className="h-4 w-4" strokeWidth={2} />
            <span>{isExporting ? 'Packaging ZIP...' : 'Download Full Android ZIP'}</span>
          </button>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap items-center gap-1.5">
          {(['All', ...FILE_CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`h-9 rounded-lg px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#171717] text-[#F4F2EE]'
                    : 'bg-[#EAE6DE] text-[#44403C] hover:bg-[#DFDAD0]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Explorer Split Grid */}
        <div className="mt-5 grid grid-cols-1 overflow-hidden rounded-2xl border border-[#171717]/12 bg-white lg:grid-cols-12">
          {/* File Sidebar */}
          <div className="flex flex-col border-b border-[#171717]/10 lg:col-span-4 lg:border-b-0 lg:border-r">
            <div className="border-b border-[#171717]/8 p-3">
              <label className="relative flex items-center">
                <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#78716C]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter files by name..."
                  className="h-9 w-full rounded-lg border border-[#171717]/10 bg-[#F4F2EE] pl-8 pr-3 text-xs text-[#171717] placeholder:text-[#78716C] focus:border-[#B92B27] focus:outline-none"
                />
              </label>
            </div>
            <div className="studio-scroll max-h-[340px] divide-y divide-[#171717]/6 overflow-y-auto lg:max-h-[540px]">
              {filteredFiles.map((file) => {
                const isSelected = file.path === activeFile.path;
                const baseName = file.path.split('/').pop() ?? file.path;
                const dirPath = file.path.includes('/')
                  ? file.path.slice(0, file.path.lastIndexOf('/'))
                  : 'root';
                return (
                  <button
                    key={file.path}
                    type="button"
                    onClick={() => setSelectedPath(file.path)}
                    className={`flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#F4F2EE] text-[#171717]' : 'text-[#44403C] hover:bg-[#FAF8F5]'
                    }`}
                  >
                    <FileCode2
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        isSelected ? 'text-[#B92B27]' : 'text-[#78716C]'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-mono text-xs font-medium">{baseName}</div>
                      <div className="truncate text-[11px] text-[#78716C]">{dirPath}</div>
                    </div>
                  </button>
                );
              })}
              {filteredFiles.length === 0 && (
                <p className="px-4 py-8 text-center text-xs text-[#78716C]">
                  No files match that filter.
                </p>
              )}
            </div>
          </div>

          {/* Code Viewer Pane */}
          <div className="flex min-w-0 flex-col bg-[#161514] text-[#F5F3EF] lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="truncate font-mono text-xs font-medium text-[#FAF8F5]">
                  {activeFile.path}
                </div>
                <div className="mt-0.5 truncate text-[11px] text-[#A8A29E]">
                  {activeFile.description}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-[#FAF8F5] transition-colors hover:bg-white/12 cursor-pointer whitespace-nowrap"
                >
                  {copiedPath === activeFile.path ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#4ADE80]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSingle}
                  aria-label="Download current file"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 text-xs font-medium text-[#FAF8F5] transition-colors hover:bg-white/12 cursor-pointer whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>File</span>
                </button>
              </div>
            </div>

            <div className="studio-scroll studio-scroll-dark max-h-[540px] overflow-auto p-4 font-mono text-[12.5px] leading-[1.6]">
              <table className="w-full border-collapse">
                <tbody>
                  {fileLines.map((line, i) => (
                    <tr key={i}>
                      <td className="select-none pr-4 text-right align-top text-[#78716C] tabular-nums">
                        {i + 1}
                      </td>
                      <td className="whitespace-pre text-[#EAE6DE]">{line || ' '}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
