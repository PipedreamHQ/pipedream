import fs from "fs";

export const checkTmp = (filename) => {
  if (!filename.startsWith("/tmp")) {
    return `/tmp/${filename}`;
  }
  return filename;
};

export const saveFile = async (Files) => {
  const FileInfo = Files[0];
  const tmpFilePath = `/tmp/${FileInfo.FileName}`;
  return fs.writeFileSync(tmpFilePath, FileInfo.FileData, "base64");
};

// Saves every file returned by ConvertAPI to the /tmp directory and returns
// their paths. Use this for conversions that can produce more than one output
// file (for example Split PDF), where `saveFile` would drop all but the first.
export const saveFiles = (Files = []) => {
  return Files.map((FileInfo) => {
    const tmpFilePath = `/tmp/${FileInfo.FileName}`;
    fs.writeFileSync(tmpFilePath, FileInfo.FileData, "base64");
    return tmpFilePath;
  });
};
