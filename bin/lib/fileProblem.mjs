// What went wrong reading or writing a file, in a sentence, for every serupa- command: a folder where a file goes, a
// file where a folder goes, no permission, a full disk. Each command says it and exits 1, with no stack trace.

/** The sentence for a file system error, or null when it isn't one (a bug, which keeps its stack). */
export function fileProblem(e) {
  const p = e && e.path ? e.path : 'a file';
  switch (e && e.code) {
    case 'EISDIR': return `${p} is a folder, not a file`;
    case 'ENOTDIR': return `${p}: part of that path is a file, not a folder`;
    case 'EEXIST': return `can't make the folder ${p}: a file is in its way`;
    case 'ENOENT': return `${p} doesn't exist`;
    case 'EACCES': case 'EPERM': return `no permission to write ${p}`;
    case 'ENOSPC': return `the disk is full, so ${p} wasn't written`;
    case 'EROFS': return `${p} is on a disk that can't be written`;
    default: return null;
  }
}

/** Runs a command's main(argv): a file system error it throws becomes "<tool>: <sentence>" and exit code 1. */
export function run(tool, main, argv) {
  const said = (e) => { const m = fileProblem(e); if (!m) throw e; console.error(`${tool}: ${m}`); return 1; };
  try {
    const code = main(argv);
    return code && typeof code.then === 'function' ? code.catch(said) : code;
  } catch (e) { return said(e); }
}
