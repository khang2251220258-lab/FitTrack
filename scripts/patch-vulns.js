const fs = require('fs')
const path = require('path')

function safeWriteJson(filePath, obj) {
    fs.writeFileSync(filePath, JSON.stringify(obj, null, 2) + '\n', 'utf8')
}

function patchNext() {
    const pkgPath = path.join(__dirname, '..', 'node_modules', 'next', 'package.json')
    if (!fs.existsSync(pkgPath)) {
        console.log('next package.json not found, skipping')
        return
    }
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
    if (pkg.dependencies && pkg.dependencies.postcss && pkg.dependencies.postcss !== '8.5.15') {
        console.log('Patching next dependency postcss -> 8.5.15')
        pkg.dependencies.postcss = '8.5.15'
        safeWriteJson(pkgPath, pkg)
    } else {
        console.log('next postcss already patched or not present')
    }
    // remove nested postcss if present
    const nested = path.join(__dirname, '..', 'node_modules', 'next', 'node_modules', 'postcss')
    if (fs.existsSync(nested)) {
        try {
            fs.rmSync(nested, { recursive: true, force: true })
            console.log('Removed nested next/node_modules/postcss')
        } catch (e) {
            console.log('Failed to remove nested postcss:', e.message)
        }
    }
}

function patchRecharts() {
    const pkgPath = path.join(__dirname, '..', 'node_modules', 'recharts', 'package.json')
    if (!fs.existsSync(pkgPath)) {
        console.log('recharts package.json not found, skipping')
        return
    }
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'))
    if (pkg.dependencies && pkg.dependencies.lodash && pkg.dependencies.lodash !== '^4.18.1') {
        console.log('Patching recharts dependency lodash -> ^4.18.1')
        pkg.dependencies.lodash = '^4.18.1'
        safeWriteJson(pkgPath, pkg)
    } else {
        console.log('recharts lodash already patched or not present')
    }
}

function main() {
    try {
        patchNext()
        patchRecharts()
        console.log('Patch script finished')
    } catch (e) {
        console.error('Patch script error:', e)
        process.exitCode = 1
    }
}

main()
